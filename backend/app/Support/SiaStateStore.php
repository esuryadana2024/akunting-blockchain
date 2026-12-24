<?php

namespace App\Support;

use App\Models\MasterRecord;
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use JsonException;

class SiaStateStore
{
    public const MAX_BACKUP_BYTES = 16 * 1024 * 1024;

    private const SINGLETON = 1;

    /** @return array{state: array, revision: int} */
    public function read(): array
    {
        // Catalog changes and transaction changes advance the revision in the same commit.
        for ($attempt = 0; $attempt < 3; $attempt++) {
            $snapshot = self::row()->firstOrFail();
            $state = $this->overlayCatalog($this->decode($snapshot->snapshot));
            $revision = (int) $snapshot->revision;

            if ($revision === (int) self::row()->value('revision')) {
                return compact('state', 'revision');
            }
        }

        abort(503, 'Penyimpanan SIA sedang sibuk. Coba lagi.');
    }

    /** @return array{result: array, revision: int} */
    public function mutate(?int $expected, callable $transition): array
    {
        return DB::transaction(function () use ($expected, $transition): array {
            self::lockCatalog();
            $snapshot = self::row()->firstOrFail();
            $revision = (int) $snapshot->revision;
            $this->checkRevision($expected, $revision);

            $current = $this->overlayCatalog($this->decode($snapshot->snapshot));
            $result = $transition($current);
            if ($result['status'] >= 200 && $result['status'] < 300 && isset($result['state'])) {
                $state = $result['state'];
                foreach (MasterDataRules::RESOURCES as $resource) {
                    abort_unless(isset($state['records'][$resource])
                        && $this->encode($state['records'][$resource]) === $this->encode($current['records'][$resource]),
                        422, 'Data master harus diperbarui melalui layanan data master.');
                }

                $revision = $this->save($state, $revision);
            }

            unset($result['state']);

            return compact('result', 'revision');
        }, 3);
    }

    /** @return array{payload: string, signature: string, revision: int} */
    public function backup(): array
    {
        ['state' => $state, 'revision' => $revision] = $this->read();
        $payload = $this->snapshotPayload($state);
        $signature = $this->signature($payload);

        return compact('payload', 'signature', 'revision');
    }

    public function restore(string $payload, string $signature, int $expected, callable $validate): int
    {
        abort_if(strlen($payload) > self::MAX_BACKUP_BYTES
            || ! preg_match('/\A[a-f0-9]{64}\z/', $signature)
            || ! hash_equals($this->signature($payload), $signature), 422, 'Tanda tangan cadangan SIA tidak valid.');

        try {
            $state = $this->decode($payload);
        } catch (JsonException) {
            abort(422, 'Cadangan data tidak valid.');
        }

        return DB::transaction(function () use ($state, $expected, $validate): int {
            self::lockCatalog();
            $revision = (int) self::row()->firstOrFail(['revision'])->revision;
            $this->checkRevision($expected, $revision);
            $validate($state);

            $state['activity'][] = [
                'id' => (string) Str::uuid(),
                'date' => now(config('sia.timezone'))->format('Y-m-d'),
                'description' => 'Cadangan data SIA dipulihkan',
            ];

            $savedRevision = $this->save($state, $revision);
            $this->restoreCatalog($state['records']);

            return $savedRevision;
        }, 3);
    }

    public static function lockCatalog(): void
    {
        // A no-op write also acquires SQLite's write lock before reading the catalog.
        DB::table('master_records')->where('id', 'business')->update(['id' => 'business']);
    }

    public function catalogChanged(): void
    {
        $this->snapshotPayload($this->overlayCatalog(self::transactionState()));
        self::row()->increment('revision');
    }

    public static function transactionState(): array
    {
        return json_decode(self::row()->value('snapshot'), true, flags: JSON_THROW_ON_ERROR);
    }

    private function overlayCatalog(array $state): array
    {
        $catalog = array_fill_keys(MasterDataRules::RESOURCES, []);
        foreach (MasterRecord::query()->whereIn('resource', MasterDataRules::RESOURCES)->orderBy('id')->cursor() as $record) {
            $catalog[$record->resource][] = $record->details();
        }
        $state['records'] = array_replace($state['records'], $catalog);

        return $state;
    }

    private function restoreCatalog(array $records): void
    {
        foreach (MasterDataRules::RESOURCES as $resource) {
            abort_unless(isset($records[$resource]) && array_is_list($records[$resource]), 422, 'Data master pada cadangan tidak lengkap.');
        }

        $current = MasterRecord::query()->whereIn('resource', MasterDataRules::RESOURCES)
            ->get(['id', 'system', 'created_at'])->keyBy('id');
        $masterRows = [];
        $timestamp = now();
        foreach (MasterDataRules::RESOURCES as $resource) {
            foreach ($records[$resource] as $row) {
                abort_if(isset($masterRows[$row['id']]), 422, 'Data master pada cadangan tidak valid.');
                $original = $current->get($row['id']);
                $masterRows[$row['id']] = [
                    'id' => $row['id'],
                    'resource' => $resource,
                    'normalized_code' => isset($row['values']['code']) ? Str::lower($row['values']['code']) : null,
                    'values' => $this->encode($row['values']),
                    'lines' => $this->encode($row['lines'] ?? []),
                    'system' => $original?->system ?? false,
                    'created_at' => $original?->created_at ?? $timestamp,
                    'updated_at' => $timestamp,
                ];
            }
        }

        abort_unless(($masterRows['business']['resource'] ?? null) === 'profil-usaha'
            && count($records['profil-usaha']) === 1, 422, 'Data master pada cadangan tidak valid.');

        // Clear existing codes before inserting the snapshot, so codes can move between records.
        DB::table('master_records')->whereIn('resource', MasterDataRules::RESOURCES)->where('id', '!=', 'business')->delete();
        DB::table('master_records')->where('id', 'business')->update($masterRows['business']);
        unset($masterRows['business']);
        foreach (array_chunk($masterRows, 100) as $batch) {
            DB::table('master_records')->insert($batch);
        }
    }

    private function checkRevision(?int $expected, int $revision): void
    {
        abort_if($expected !== null && $expected !== $revision, 409, 'Data akuntansi telah berubah. Muat ulang halaman.');
    }

    private function save(array $state, int $revision): int
    {
        $this->snapshotPayload($state);
        $state['records'] = array_diff_key($state['records'], array_flip(MasterDataRules::RESOURCES));
        self::row()->update(['snapshot' => $this->encode($state), 'revision' => ++$revision]);

        return $revision;
    }

    private function snapshotPayload(array $state): string
    {
        $payload = $this->encode($state);
        abort_if(strlen($payload) > self::MAX_BACKUP_BYTES, 413, 'Data SIA melebihi batas ukuran cadangan.');

        return $payload;
    }

    private function signature(string $payload): string
    {
        $key = config('app.key');
        abort_unless(is_string($key) && $key !== '', 503, 'Cadangan SIA belum tersedia.');
        $hmac = hash_init('sha256', HASH_HMAC, $key);
        hash_update($hmac, "sia-accounting-backup-v1\0");
        hash_update($hmac, $payload);

        return hash_final($hmac);
    }

    private function encode(array $value): string
    {
        return json_encode($value, JSON_THROW_ON_ERROR | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    }

    private function decode(string $value): array
    {
        return json_decode($value, true, flags: JSON_THROW_ON_ERROR);
    }

    private static function row(): Builder
    {
        return DB::table('sia_accounting_states')->where('id', self::SINGLETON);
    }
}
