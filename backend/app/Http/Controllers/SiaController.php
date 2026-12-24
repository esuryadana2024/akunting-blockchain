<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Support\MasterDataRules;
use App\Support\SiaEngine;
use App\Support\SiaStateStore;
use Closure;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class SiaController extends Controller
{
    private const ADMIN_PAGES = ['pengguna', 'cadangkan-data', 'cetak-ekspor'];

    private const SALE_PAGES = ['quotation', 'sales-invoice'];

    public function __construct(
        private readonly SiaEngine $engine,
        private readonly SiaStateStore $store,
        private readonly MasterDataController $master,
        private readonly AccountController $accounts,
    ) {}

    public function menu(Request $request): JsonResponse
    {
        return $this->response($this->engine->run(['operation' => 'menu', 'access' => $this->access($request)]));
    }

    public function index(Request $request, string $page): JsonResponse
    {
        $this->requirePage($request, $page);
        if ($page === 'pengguna') {
            Gate::authorize('manage-accounts');

            return $this->accounts->index();
        }
        if ($page === 'cadangkan-data') {
            return $this->readBackup($request);
        }
        $operation = match ($page) {
            'dashboard' => 'dashboard',
            'cetak-ekspor' => 'reports',
            default => 'list',
        };

        return $this->read($request, $operation, $page, $this->listing($request));
    }

    public function show(Request $request, string $page, string $id): JsonResponse
    {
        $this->requirePage($request, $page);
        if ($page === 'pengguna') {
            Gate::authorize('manage-accounts');

            return $this->response(['status' => 200, 'body' => ['user' => $this->account($id)->accountDetails()]]);
        }

        return $this->read($request, 'detail', $page, ['id' => $id]);
    }

    public function form(Request $request, string $page): JsonResponse
    {
        $this->requirePage($request, $page, write: true);
        abort_if(in_array($page, self::ADMIN_PAGES, true), 405);

        $context = $request->validate([
            'formOperation' => ['required', Rule::in(['create', 'edit', 'action'])],
            'id' => ['sometimes', 'required', 'string', 'max:180'],
            'action' => ['sometimes', 'required', 'string', 'max:80'],
            'sourceOrderId' => ['sometimes', 'nullable', 'string', 'max:180'],
        ]);

        return $this->read($request, 'form', $page, $context + $this->input($request));
    }

    public function storeRecord(Request $request, string $page): JsonResponse
    {
        $this->requirePage($request, $page, write: true);
        if ($page === 'pengguna') {
            Gate::authorize('manage-accounts');

            return $this->accounts->store($request);
        }
        if ($page !== 'master-aset' && in_array($page, MasterDataRules::RESOURCES, true)) {
            return $this->master->store($request, $page, app(MasterDataRules::class));
        }

        return $this->write($request, 'create', $page, $this->input($request));
    }

    public function updateRecord(Request $request, string $page, string $id): JsonResponse
    {
        $this->requirePage($request, $page, write: true);
        if ($page === 'pengguna') {
            Gate::authorize('manage-accounts');

            return $this->accounts->update($request, $this->account($id));
        }
        if ($page !== 'master-aset' && in_array($page, MasterDataRules::RESOURCES, true)) {
            return $this->master->update($request, $page, $id, app(MasterDataRules::class));
        }

        return $this->write($request, 'update', $page, ['id' => $id] + $this->input($request));
    }

    public function action(Request $request, string $page, string $id, string $action): JsonResponse
    {
        $this->requirePage($request, $page, write: true);

        return $this->write($request, 'action', $page, ['id' => $id, 'action' => $action] + $this->input($request));
    }

    public function export(Request $request, string $page): Response|JsonResponse
    {
        $this->requirePage($request, $page);
        $result = $this->engine->run($this->message($request, 'export', $page, $this->listing($request))
            + ['state' => $this->store->read()['state']]);
        if ($result['status'] !== 200 || ! isset($result['csv'])) {
            return $this->response($result);
        }

        return response($result['csv'], 200, [
            'Cache-Control' => 'no-store',
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="'.$page.'.csv"',
        ]);
    }

    public function document(Request $request, string $page, string $id): JsonResponse
    {
        $this->requireSalePage($request, $page, write: $request->boolean('email'));

        return $this->read($request, 'document', $page, ['id' => $id, 'email' => $request->boolean('email')]);
    }

    public function documentPreview(Request $request, string $page): JsonResponse
    {
        $this->requireSalePage($request, $page, write: true);
        $source = $this->sourceOrder($request);

        return $this->read($request, 'document', $page, $this->input($request) + [
            'email' => $request->boolean('email'),
        ] + ($source === null ? [] : ['sourceOrderId' => $source]));
    }

    public function drafts(Request $request, string $page): JsonResponse
    {
        $this->requireSalePage($request, $page, write: true);

        return $this->read($request, 'draft-list', $page, $this->listing($request));
    }

    public function showDraft(Request $request, string $page, string $id): JsonResponse
    {
        $this->requireSalePage($request, $page, write: true);

        return $this->read($request, 'draft-detail', $page, ['id' => $id]);
    }

    public function draftDocument(Request $request, string $page, string $id): JsonResponse
    {
        $this->requireSalePage($request, $page, write: true);

        return $this->read($request, 'document', $page, ['id' => $id, 'draft' => true, 'email' => $request->boolean('email')]);
    }

    public function saveDraft(Request $request, string $page, ?string $id = null): JsonResponse
    {
        $this->requireSalePage($request, $page, write: true);
        $values = $this->input($request);
        $source = $this->sourceOrder($request);
        if ($source !== null) {
            $values['sourceOrderId'] = $source;
        }

        return $this->write($request, 'draft-save', $page, ['id' => $id] + $values);
    }

    public function issueDraft(Request $request, string $page, string $id): JsonResponse
    {
        $this->requireSalePage($request, $page, write: true);

        return $this->write($request, 'draft-issue', $page, ['id' => $id] + $this->input($request));
    }

    public function readBackup(Request $request): JsonResponse
    {
        $this->requirePage($request, 'cadangkan-data');

        return $this->response(['status' => 200, 'body' => ['data' => $this->store->backup()]]);
    }

    public function restoreBackup(Request $request): JsonResponse
    {
        $this->requirePage($request, 'cadangkan-data', write: true);
        $input = $request->validate([
            'payload' => ['required', 'string', 'max:'.SiaStateStore::MAX_BACKUP_BYTES],
            'signature' => ['required', 'string', 'regex:/\A[a-f0-9]{64}\z/'],
            'revision' => ['required', 'integer', 'min:0'],
        ]);
        $revision = $this->store->restore($input['payload'], $input['signature'], (int) $input['revision'], function (array $state) use ($request): void {
            $result = $this->engine->run($this->message($request, 'validate', 'cadangkan-data') + ['state' => $state]);
            if ($result['status'] !== 200) {
                throw ValidationException::withMessages(['payload' => $result['body']['message'] ?? 'Cadangan data tidak valid.']);
            }
        });

        return $this->response(['status' => 200, 'body' => ['data' => ['revision' => $revision]]], $revision);
    }

    private function requirePage(Request $request, string $page, bool $write = false): void
    {
        $adminOnly = in_array($page, self::ADMIN_PAGES, true);
        abort_unless($adminOnly || in_array($page, config('sia.pages'), true), 404);
        $access = $this->access($request);
        $permission = $access['permissions'][$page] ?? null;
        abort_unless($access['admin'] || (! $adminOnly && ($permission === 'edit' || (! $write && $permission === 'view'))), 403);
    }

    private function requireSalePage(Request $request, string $page, bool $write): void
    {
        abort_unless(in_array($page, self::SALE_PAGES, true), 404);
        $this->requirePage($request, $page, $write);
    }

    private function account(string $id): User
    {
        abort_unless(ctype_digit($id) && strlen($id) <= 18, 404);

        return User::findOrFail($id);
    }

    private function access(Request $request): array
    {
        $user = $request->user();

        return ['admin' => $user->isAdministrator(), 'permissions' => $user->permissions ?? []];
    }

    private function message(Request $request, string $operation, string $page, array $parameters = []): array
    {
        return ['operation' => $operation, 'page' => $page, 'access' => $this->access($request)] + $parameters;
    }

    private function read(Request $request, string $operation, string $page, array $parameters = []): JsonResponse
    {
        $stored = $this->store->read();
        $result = $this->engine->run($this->message($request, $operation, $page, $parameters) + ['state' => $stored['state']]);

        return $this->response($result, $stored['revision']);
    }

    private function write(Request $request, string $operation, string $page, array $parameters = []): JsonResponse
    {
        $input = $request->validate(['revision' => ['sometimes', 'required', 'integer', 'min:0']]);
        $expected = isset($input['revision']) ? (int) $input['revision'] : null;
        $message = $this->message($request, $operation, $page, $parameters);
        $commit = $this->store->mutate($expected, fn (array $state): array => $this->engine->run($message + ['state' => $state]));

        return $this->response($commit['result'], $commit['revision']);
    }

    private function response(array $result, ?int $revision = null): JsonResponse
    {
        $body = $result['body'];
        if ($revision !== null && $result['status'] < 400) {
            $body['meta']['revision'] = $revision;
        }

        return response()->json($body, $result['status'], ['Cache-Control' => 'no-store']);
    }

    private function listing(Request $request): array
    {
        $input = $request->validate([
            'page' => ['sometimes', 'required', 'integer', 'between:1,1000000'],
            'per_page' => ['sometimes', 'required', 'integer', 'between:1,100'],
            'search' => ['sometimes', 'nullable', 'string', 'max:160'],
            'status' => ['sometimes', 'nullable', 'string', 'max:100'],
            'filters' => ['sometimes', 'array', 'max:30'],
            'filters.*' => ['nullable', $this->cellRule()],
        ]);

        return [
            'pageNumber' => (int) ($input['page'] ?? 1),
            'perPage' => (int) ($input['per_page'] ?? 25),
            'search' => $input['search'] ?? '',
            'status' => $input['status'] ?? '',
            'filters' => (object) $this->normalizeCells($input['filters'] ?? []),
        ];
    }

    private function input(Request $request): array
    {
        $input = $request->validate([
            'values' => ['sometimes', 'array', 'max:50'],
            'values.*' => ['nullable', $this->cellRule()],
            'lines' => ['sometimes', 'array', 'list', 'max:500'],
            'lines.*' => ['array', 'max:30'],
            'lines.*.*' => ['nullable', $this->cellRule()],
        ]);

        if (array_key_exists('values', $input)) {
            $input['values'] = (object) $this->normalizeCells($input['values']);
        }
        if (array_key_exists('lines', $input)) {
            $input['lines'] = array_map(fn (array $line): object => (object) $this->normalizeCells($line), $input['lines']);
        }

        return $input;
    }

    private function normalizeCells(array $values): array
    {
        return array_map(fn ($value) => $value ?? '', $values);
    }

    private function cellRule(): Closure
    {
        return static function (string $attribute, mixed $value, Closure $fail): void {
            $valid = (is_string($value) && strlen($value) <= 4000)
                || ((is_int($value) || is_float($value)) && is_finite((float) $value));
            if (! $valid) {
                $fail('Isi dengan teks atau angka yang valid.');
            }
        };
    }

    private function sourceOrder(Request $request): ?string
    {
        return $request->validate(['sourceOrderId' => ['nullable', 'string', 'max:180']])['sourceOrderId'] ?? null;
    }
}
