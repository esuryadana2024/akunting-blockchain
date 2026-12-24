<?php

namespace App\Http\Controllers;

use App\Models\MasterRecord;
use App\Support\MasterDataRules;
use App\Support\SiaStateStore;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Pagination\Cursor;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class MasterDataController extends Controller
{
    public function index(Request $request, string $resource): JsonResponse
    {
        $this->authorizeResource($request, $resource);

        $filters = $request->validate([
            'per_page' => ['sometimes', 'required', 'integer', 'between:1,100'],
            'cursor' => ['sometimes', 'required', 'string', 'max:256'],
        ]);
        $cursor = isset($filters['cursor']) ? $this->readCursor($filters['cursor']) : null;
        $page = MasterRecord::inResource($resource)->orderBy('id')
            ->cursorPaginate($filters['per_page'] ?? 100, ['*'], 'cursor', $cursor);

        return $this->respond([
            'data' => $page->getCollection()->map->details()->all(),
            'meta' => ['next_cursor' => $page->nextCursor()?->encode()],
        ]);
    }

    public function show(Request $request, string $resource, string $id): JsonResponse
    {
        $this->authorizeResource($request, $resource);
        $record = MasterRecord::inResource($resource)->findOrFail($id);

        return $this->respond(['data' => $record->details()]);
    }

    public function store(Request $request, string $resource, MasterDataRules $rules): JsonResponse
    {
        $this->authorizeResource($request, $resource, write: true);
        if ($resource === 'profil-usaha') {
            throw ValidationException::withMessages(['values' => 'Gunakan profil usaha yang sudah tersedia.']);
        }

        return $this->save($request, $resource, $rules);
    }

    public function update(Request $request, string $resource, string $id, MasterDataRules $rules): JsonResponse
    {
        $this->authorizeResource($request, $resource, write: true);

        return $this->save($request, $resource, $rules, $id);
    }

    public function uploadImage(Request $request, string $resource): JsonResponse
    {
        $this->authorizeResource($request, $resource, write: true);
        abort_unless($resource === 'produk', 404);

        $input = $request->validate([
            'image' => ['required', 'file', 'image', 'mimes:jpg,jpeg,png,webp,gif', 'max:5120'],
        ]);
        $path = $input['image']->store('products', 'public');
        abort_unless(is_string($path) && $path !== '', 500, 'Gambar produk gagal disimpan.');

        return $this->respond([
            'data' => [
                'path' => '/storage/'.$path,
                'url' => Storage::disk('public')->url($path),
            ],
        ], 201);
    }

    public function updateImage(Request $request, string $resource, string $id): JsonResponse
    {
        $this->authorizeResource($request, $resource, write: true);
        abort_unless($resource === 'produk', 404);

        $input = $request->validate([
            'values' => ['required', 'array:code,name,description,imageUrl,price'],
            'values.code' => ['required', 'string', 'max:'.MasterDataRules::CODE_MAX_LENGTH],
            'values.name' => ['required', 'string', 'max:160'],
            'values.description' => ['nullable', 'string', 'max:4000'],
            'values.imageUrl' => ['nullable', 'string', 'max:2048'],
            'values.price' => ['required', 'numeric', 'integer', 'between:0,9007199254740991'],
        ]);
        $values = $input['values'];
        $imageUrl = trim((string) ($values['imageUrl'] ?? ''));
        if ($imageUrl !== '' && ! preg_match('/\Ahttps?:\/\/[^\s]+\z/i', $imageUrl)
            && ! str_starts_with($imageUrl, '/storage/')) {
            throw ValidationException::withMessages(['values.imageUrl' => 'URL gambar harus menggunakan http, https, atau /storage/.']);
        }

        try {
            $record = DB::transaction(function () use ($id, $values, $imageUrl): MasterRecord {
                SiaStateStore::lockCatalog();
                $code = Str::lower(trim($values['code']));
                $record = MasterRecord::inResource('produk')->find($id)
                    ?? MasterRecord::inResource('produk')->where('normalized_code', $code)->first();
                $record ??= new MasterRecord;
                $isNew = ! $record->exists;
                if (MasterRecord::inResource('produk')->where('normalized_code', $code)
                    ->when(! $isNew, fn ($query) => $query->whereKeyNot($record->id))->exists()) {
                    throw ValidationException::withMessages(['values.code' => 'Kode sudah dipakai.']);
                }

                $record->id = $isNew ? $id : $record->id;
                $record->resource = 'produk';
                $record->normalized_code = $code;
                $record->values = $isNew
                    ? [
                        'code' => $values['code'], 'name' => $values['name'],
                        'description' => trim((string) ($values['description'] ?? '')),
                        'imageUrl' => $imageUrl, 'itemId' => '', 'price' => (int) $values['price'],
                        'salesAccountId' => 'penjualan', 'returnAccountId' => 'retur-penjualan', 'cogsAccountId' => 'hpp',
                    ]
                    : [...$record->values, 'code' => $values['code'], 'name' => $values['name'],
                        'description' => trim((string) ($values['description'] ?? '')),
                        'imageUrl' => $imageUrl, 'price' => (int) $values['price']];
                $record->lines ??= [];
                $changed = $record->isDirty();
                $record->save();
                if ($changed) {
                    app(SiaStateStore::class)->catalogChanged();
                }

                return $record;
            }, 3);
        } catch (UniqueConstraintViolationException $exception) {
            if (! str_contains($exception->getMessage(), 'normalized_code')) {
                throw $exception;
            }

            throw ValidationException::withMessages(['values.code' => 'Kode sudah dipakai.']);
        }

        return $this->respond(['data' => $record->details()], $record->wasRecentlyCreated ? 201 : 200);
    }

    private function authorizeResource(Request $request, string $resource, bool $write = false): void
    {
        abort_unless(in_array($resource, MasterDataRules::RESOURCES, true), 404);

        $user = $request->user();
        $permission = ($user->permissions ?? [])[$resource] ?? null;
        abort_unless($user->isAdministrator() || $permission === 'edit' || (! $write && $permission === 'view'), 403);
    }

    private function save(Request $request, string $resource, MasterDataRules $rules, ?string $id = null): JsonResponse
    {
        try {
            $record = DB::transaction(function () use ($request, $resource, $rules, $id): MasterRecord {
                SiaStateStore::lockCatalog();

                $record = $id === null ? new MasterRecord : MasterRecord::inResource($resource)->find($id);
                if ($record === null && $resource === 'produk') {
                    $inputValues = $request->input('values');
                    $code = is_array($inputValues) && is_string($inputValues['code'] ?? null)
                        ? Str::lower(trim($inputValues['code'])) : '';
                    $record = $code === ''
                        ? null
                        : MasterRecord::inResource('produk')->where('normalized_code', $code)->first();
                }
                $record ??= $id === null || $resource === 'produk' ? new MasterRecord : MasterRecord::inResource($resource)->findOrFail($id);
                $isNew = ! $record->exists;
                [$values, $lines, $code] = $rules->validate($request, $resource, $record);

                $record->id = $isNew ? ($id ?? (string) Str::uuid()) : $record->id;
                $record->resource = $resource;
                $record->normalized_code = $code;
                $record->values = $values;
                $record->lines = $lines;
                $changed = $record->isDirty();
                $record->save();
                if ($changed) {
                    app(SiaStateStore::class)->catalogChanged();
                }

                return $record;
            }, 3);
        } catch (UniqueConstraintViolationException $exception) {
            if (! str_contains($exception->getMessage(), 'normalized_code')) {
                throw $exception;
            }

            throw ValidationException::withMessages(['values.code' => 'Kode sudah dipakai.']);
        }

        return $this->respond(['data' => $record->details()], $record->wasRecentlyCreated ? 201 : 200);
    }

    private function readCursor(string $encoded): Cursor
    {
        $cursor = Cursor::fromEncoded($encoded);
        $id = $cursor?->toArray()['id'] ?? null;
        if (! is_string($id) || ! preg_match('/\A[a-z0-9-]{1,64}\z/', $id) || $cursor->pointsToNextItems() !== true) {
            throw ValidationException::withMessages(['cursor' => 'Posisi halaman tidak valid.']);
        }

        return $cursor;
    }

    private function respond(array $payload, int $status = 200): JsonResponse
    {
        return response()->json($payload, $status, ['Cache-Control' => 'no-store']);
    }
}
