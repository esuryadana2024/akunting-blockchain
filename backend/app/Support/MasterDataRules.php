<?php

namespace App\Support;

use App\Models\MasterRecord;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class MasterDataRules
{
    public const RESOURCES = [
        'profil-usaha', 'daftar-akun', 'pelanggan', 'pemasok', 'rekening', 'produk',
        'kategori-inventory', 'satuan-barang', 'gudang', 'master-aset', 'inventory-item',
    ];

    private const PRODUCT_ACCOUNTS = [
        'salesAccountId' => ['penjualan', 'Pendapatan'],
        'returnAccountId' => ['retur-penjualan', 'Pendapatan'],
        'cogsAccountId' => ['hpp', 'Beban'],
    ];

    private const ID = ['required', 'string', 'regex:/\A[a-z0-9-]{1,64}\z/'];

    private const OPTIONAL_ID = ['nullable', 'string', 'regex:/\A[a-z0-9-]{1,64}\z/'];

    public const CODE_MAX_LENGTH = 100;

    private const MONEY = ['bail', 'required', 'numeric', 'integer', 'between:0,9007199254740991'];

    public function validate(Request $request, string $resource, MasterRecord $record): array
    {
        $fields = $this->valueRules($resource);
        $rules = [
            'id' => ['missing'],
            'values' => ['required', 'array:'.implode(',', array_keys($fields))],
            'lines' => ['sometimes', 'array', 'list', $resource === 'produk' ? 'max:100' : 'max:0'],
        ];
        foreach ($fields as $field => $fieldRules) {
            $rules['values.'.$field] = $fieldRules;
        }
        if ($resource === 'produk') {
            $rules += [
                'lines.*' => ['required', 'array:itemId,quantity,unitId'],
                'lines.*.itemId' => self::ID,
                'lines.*.quantity' => ['bail', 'required', 'numeric', 'between:0.000001,1000000000', 'multiple_of:0.000001'],
                'lines.*.unitId' => self::ID,
            ];
        }

        $payload = $request->validate($rules);
        $values = $payload['values'];
        $lines = $payload['lines'] ?? $record->lines ?? [];
        $code = isset($values['code']) ? Str::lower($values['code']) : null;

        if ($code !== null && Str::length($code) > self::CODE_MAX_LENGTH) {
            $this->reject('values.code', 'Gunakan kode yang lebih pendek.');
        }
        if ($code !== null && MasterRecord::inResource($resource)->where('normalized_code', $code)
            ->when($record->exists, fn ($query) => $query->whereKeyNot($record->id))->exists()) {
            $this->reject('values.code', 'Kode sudah dipakai.');
        }

        $values = match ($resource) {
            'profil-usaha' => ['currency' => 'IDR'] + $values,
            'daftar-akun' => $this->validateAccount($record, $values),
            'rekening' => $this->validateBank($record, $values),
            'produk' => $this->validateProduct($record, $values, $lines),
            'master-aset' => $this->validateAsset($record, $values),
            'inventory-item' => $this->validateItem($record, $values),
            default => $values,
        };

        foreach ($lines as &$line) {
            $line['quantity'] = (float) $line['quantity'];
        }
        unset($line);

        return [array_map(fn ($value) => $value ?? '', $values), $lines, $code];
    }

    private function valueRules(string $resource): array
    {
        $name = ['required', 'string', 'max:160'];
        $basic = ['code' => ['required', 'string', 'max:'.self::CODE_MAX_LENGTH], 'name' => $name];
        $contact = ['email' => ['nullable', 'string', 'email', 'max:254'], 'phone' => ['nullable', 'string', 'max:80']];

        return match ($resource) {
            'profil-usaha' => [
                'name' => $name,
                'owner' => $name,
                'address' => ['required', 'string', 'max:1000'],
                'currency' => ['sometimes', 'required', Rule::in(['IDR'])],
            ] + $contact,
            'daftar-akun' => $basic + ['kind' => ['required', Rule::in(['Aset', 'Liabilitas', 'Ekuitas', 'Pendapatan', 'Beban'])]],
            'pelanggan', 'pemasok' => $basic + $contact + ['city' => ['nullable', 'string', 'max:120']],
            'rekening' => $basic + ['type' => ['required', Rule::in(['Kas', 'Bank'])], 'accountId' => self::ID],
            'produk' => $basic + [
                'description' => ['nullable', 'string', 'max:4000'],
                'imageUrl' => ['nullable', 'string', 'max:2048'],
                'itemId' => self::OPTIONAL_ID,
                'price' => self::MONEY,
                'salesAccountId' => self::OPTIONAL_ID,
                'returnAccountId' => self::OPTIONAL_ID,
                'cogsAccountId' => self::OPTIONAL_ID,
            ],
            'gudang' => $basic + ['location' => ['required', 'string', 'max:255']],
            'master-aset' => $basic + [
                'date' => ['nullable', 'date_format:Y-m-d'],
                'cost' => ['nullable', 'numeric', 'integer', 'between:0,9007199254740991'],
                'residual' => ['nullable', 'numeric', 'integer', 'between:0,9007199254740991'],
                'usefulMonths' => ['nullable', 'numeric', 'integer', 'between:1,9007199254740991'],
            ],
            'inventory-item' => $basic + [
                'categoryId' => self::ID,
                'unitId' => self::ID,
                'warehouseId' => self::ID,
                'inventoryAccountId' => self::OPTIONAL_ID,
                'unitCost' => self::MONEY,
                'minimum' => ['bail', 'required', 'numeric', 'between:0,1000000000', 'multiple_of:0.000001'],
                'notes' => ['nullable', 'string', 'max:1000'],
            ],
            'kategori-inventory', 'satuan-barang' => $basic,
        };
    }

    private function validateAccount(MasterRecord $record, array $values): array
    {
        if (! $record->exists || $record->values['kind'] === $values['kind']) {
            return $values;
        }
        $products = MasterRecord::inResource('produk')->where(function ($query) use ($record): void {
            foreach (array_keys(self::PRODUCT_ACCOUNTS) as $key) {
                $query->orWhere('values->'.$key, $record->id);
            }
        });
        if ($record->system
            || $this->hasReference('rekening', 'accountId', $record->id)
            || $this->hasReference('inventory-item', 'inventoryAccountId', $record->id)
            || $products->exists()
            || $this->accountInHistory($record->id)) {
            $this->reject('values.kind', 'Kelompok akun yang sudah dipakai tidak dapat diubah.');
        }

        return $values;
    }

    private function validateBank(MasterRecord $record, array $values): array
    {
        $id = $values['accountId'];
        $account = $this->reference('daftar-akun', $id, 'values.accountId');
        if ($account->values['kind'] !== 'Aset'
            || ($account->system && ! in_array($id, ['kas', 'bank'], true))
            || $this->hasReference('inventory-item', 'inventoryAccountId', $id)) {
            $this->reject('values.accountId', 'Pilih akun yang dapat digunakan sebagai kas atau bank.');
        }
        if ($record->exists && $record->values['accountId'] !== $id) {
            $this->reject('values.accountId', 'Akun terhubung pada rekening yang sudah dibuat tidak dapat diubah.');
        }
        if (MasterRecord::inResource('rekening')->where('values->accountId', $id)
            ->when($record->exists, fn ($query) => $query->whereKeyNot($record->id))->exists()) {
            $this->reject('values.accountId', 'Akun buku besar ini sudah terhubung ke rekening lain.');
        }

        return $values;
    }

    private function validateProduct(MasterRecord $record, array $values, array $lines): array
    {
        $imageUrl = trim((string) (array_key_exists('imageUrl', $values)
            ? $values['imageUrl'] : ($record->values['imageUrl'] ?? '')));
        if ($imageUrl !== '' && ! preg_match('/\Ahttps?:\/\/[^\s]+\z/i', $imageUrl)
            && ! str_starts_with($imageUrl, '/storage/')) {
            $this->reject('values.imageUrl', 'URL gambar harus menggunakan http, https, atau /storage/.');
        }
        $values['description'] = trim((string) (array_key_exists('description', $values)
            ? $values['description'] : ($record->values['description'] ?? '')));
        $values['imageUrl'] = $imageUrl;
        $itemId = array_key_exists('itemId', $values) ? ($values['itemId'] ?? '') : ($record->values['itemId'] ?? '');
        if ($itemId !== '') {
            $this->reference('inventory-item', $itemId, 'values.itemId');
        } elseif ($lines !== []) {
            $this->reject('lines', 'Komposisi bahan memerlukan item persediaan.');
        }

        foreach (self::PRODUCT_ACCOUNTS as $field => [$default, $kind]) {
            $accountId = $values[$field] ?? $record->values[$field] ?? $default;
            $account = $this->reference('daftar-akun', $accountId, 'values.'.$field);
            if ($account->values['kind'] !== $kind) {
                $this->reject('values.'.$field, "Akun harus dari kelompok {$kind}.");
            }
            $values[$field] = $accountId;
        }

        $ingredients = [];
        $conversions = null;
        foreach ($lines as $index => $line) {
            $lineItem = $line['itemId'];
            if ($lineItem === $itemId) {
                $this->reject("lines.{$index}.itemId", 'Bahan tidak boleh sama dengan barang jadi.');
            }
            if (isset($ingredients[$lineItem])) {
                $this->reject("lines.{$index}.itemId", 'Satu bahan tidak boleh dipakai lebih dari satu kali.');
            }
            $material = $this->reference('inventory-item', $lineItem, "lines.{$index}.itemId");
            $this->reference('satuan-barang', $line['unitId'], "lines.{$index}.unitId");
            $baseUnit = $material->values['unitId'];
            if ($baseUnit !== $line['unitId']) {
                $conversions ??= SiaStateStore::transactionState()['records']['conversion'] ?? [];
                if (! $this->hasUnitConversion($conversions, $lineItem, $line['unitId'], $baseUnit)) {
                    $this->reject("lines.{$index}.unitId", 'Atur konversi dari satuan bahan ke satuan dasar.');
                }
            }
            $ingredients[$lineItem] = true;
        }
        $values['itemId'] = $itemId;
        $values['price'] = (int) $values['price'];

        return $values;
    }

    private function hasUnitConversion(array $conversions, string $itemId, string $from, string $to): bool
    {
        $links = [];
        foreach ($conversions as ['values' => $conversion]) {
            if ($conversion['itemId'] !== $itemId || $conversion['factor'] <= 0) {
                continue;
            }
            $links[$conversion['fromUnitId']][] = $conversion['toUnitId'];
            $links[$conversion['toUnitId']][] = $conversion['fromUnitId'];
        }

        $queue = [$from];
        $visited = [$from => true];
        for ($index = 0; isset($queue[$index]); $index++) {
            foreach ($links[$queue[$index]] ?? [] as $unit) {
                if ($unit === $to) {
                    return true;
                }
                if (! isset($visited[$unit])) {
                    $visited[$unit] = true;
                    $queue[] = $unit;
                }
            }
        }

        return false;
    }

    private function validateItem(MasterRecord $record, array $values): array
    {
        foreach (['categoryId' => 'kategori-inventory', 'unitId' => 'satuan-barang', 'warehouseId' => 'gudang'] as $field => $resource) {
            $this->reference($resource, $values[$field], 'values.'.$field);
        }

        $accountId = $values['inventoryAccountId'] ?? $record->values['inventoryAccountId'] ?? 'persediaan';
        $account = $this->reference('daftar-akun', $accountId, 'values.inventoryAccountId');
        if ($account->values['kind'] !== 'Aset'
            || ($account->system && $accountId !== 'persediaan')
            || $this->hasReference('rekening', 'accountId', $accountId)) {
            $this->reject('values.inventoryAccountId', 'Pilih akun aset untuk persediaan.');
        }

        $accountChanged = $record->exists && ($record->values['inventoryAccountId'] ?? 'persediaan') !== $accountId;
        $unitChanged = $record->exists && $record->values['unitId'] !== $values['unitId'];
        if ($accountChanged || $unitChanged) {
            $history = SiaStateStore::transactionState();
            $hasMovements = in_array($record->id, array_column($history['movements'], 'itemId'), true);
            if ($accountChanged && ($hasMovements || $this->itemAccountInHistory($history, $record->id))) {
                $this->reject('values.inventoryAccountId', 'Akun persediaan terkunci karena item sudah digunakan.');
            }
            if ($unitChanged && ($hasMovements || $this->isProductItem($record->id) || $this->itemInHistory($history, $record->id))) {
                $this->reject('values.unitId', 'Satuan dasar tidak dapat diubah setelah item digunakan.');
            }
        }

        $values['inventoryAccountId'] = $accountId;
        $values['unitCost'] = (int) $values['unitCost'];
        $values['minimum'] = (float) $values['minimum'];

        return $values;
    }

    private function isProductItem(string $itemId): bool
    {
        foreach (MasterRecord::inResource('produk')->select(['id', 'values', 'lines'])->cursor() as $product) {
            if ($product->values['itemId'] === $itemId || in_array($itemId, array_column($product->lines, 'itemId'), true)) {
                return true;
            }
        }

        return false;
    }

    private function accountInHistory(string $accountId): bool
    {
        $history = SiaStateStore::transactionState();
        foreach ($history['journal'] as $entry) {
            if (in_array($accountId, array_column($entry['lines'], 'accountId'), true)) {
                return true;
            }
        }
        foreach ($history['records']['sales-invoice'] ?? [] as $invoice) {
            foreach ($invoice['lines'] ?? [] as $line) {
                foreach (array_keys(self::PRODUCT_ACCOUNTS) as $field) {
                    if (($line[$field] ?? null) === $accountId) {
                        return true;
                    }
                }
            }
        }

        return false;
    }

    private function itemAccountInHistory(array $history, string $itemId): bool
    {
        foreach ($history['records']['sales-invoice'] ?? [] as $invoice) {
            foreach ($invoice['lines'] ?? [] as $line) {
                if (($line['itemId'] ?? null) === $itemId && isset($line['inventoryAccountId'])) {
                    return true;
                }
            }
        }

        return false;
    }

    private function itemInHistory(array $history, string $itemId): bool
    {
        foreach ($history['records'] as $rows) {
            foreach ($rows as $row) {
                if (($row['values']['itemId'] ?? null) === $itemId
                    || in_array($itemId, array_column($row['lines'] ?? [], 'itemId'), true)) {
                    return true;
                }
            }
        }

        return false;
    }

    private function validateAsset(MasterRecord $record, array $values): array
    {
        $values += $record->values ?? [];
        if (isset($values['residual']) && (! isset($values['cost']) || $values['residual'] > $values['cost'])) {
            $this->reject('values.residual', 'Nilai residu memerlukan harga perolehan dan tidak boleh melebihinya.');
        }
        foreach (['cost', 'residual', 'usefulMonths'] as $field) {
            if (isset($values[$field])) {
                $values[$field] = (int) $values[$field];
            }
        }

        return array_filter($values, fn ($value) => $value !== null);
    }

    private function reference(string $resource, string $id, string $field): MasterRecord
    {
        $record = MasterRecord::inResource($resource)->find($id);
        if ($record === null) {
            $this->reject($field, 'Pilih referensi yang tersedia.');
        }

        return $record;
    }

    private function hasReference(string $resource, string $field, string $id): bool
    {
        return MasterRecord::inResource($resource)->where('values->'.$field, $id)->exists();
    }

    private function reject(string $field, string $message): never
    {
        throw ValidationException::withMessages([$field => $message]);
    }
}
