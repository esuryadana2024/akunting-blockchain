<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class AccountController extends Controller
{
    public function index(): JsonResponse
    {
        $users = User::orderBy('name')->orderBy('id')->get()->map->accountDetails();

        return response()->json(['users' => $users], headers: ['Cache-Control' => 'no-store']);
    }

    public function store(Request $request): JsonResponse
    {
        $values = $this->validatedAccount($request);
        $user = DB::transaction(function () use ($request, $values): User {
            $this->lockAdministrators($request->user());

            return User::create($values);
        }, 3);

        return response()->json(['user' => $user->accountDetails()], 201, ['Cache-Control' => 'no-store']);
    }

    public function update(Request $request, User $user): JsonResponse
    {
        $values = $this->validatedAccount($request, $user);
        $editingSelf = $request->user()->is($user);
        if ($editingSelf && $values['role'] !== 'admin') {
            throw ValidationException::withMessages(['role' => 'Peran administrator pada akun sendiri tidak dapat diubah.']);
        }
        if ($editingSelf && ! $values['active']) {
            throw ValidationException::withMessages(['active' => 'Akun sendiri tidak dapat dinonaktifkan.']);
        }

        DB::transaction(function () use ($request, $user, $values): void {
            $this->lockAdministrators($request->user());
            $user->update($values);
        }, 3);

        if ($editingSelf) {
            Auth::guard('web')->setUser($user);
        }

        return response()->json(['user' => $user->accountDetails()], headers: ['Cache-Control' => 'no-store']);
    }

    private function lockAdministrators(User $actor): void
    {
        // Serialize administrator changes and recheck the acting account before writing.
        $administrators = User::where('role', 'admin')->where('active', true)->orderBy('id')->lockForUpdate()->pluck('id');
        abort_unless($administrators->contains($actor->id), 403);
    }

    private function validatedAccount(Request $request, ?User $user = null): array
    {
        if (is_string($request->input('email'))) {
            $request->merge(['email' => Str::lower($request->input('email'))]);
        }
        $uniqueEmail = Rule::unique(User::class);
        if ($user) {
            $uniqueEmail->ignore($user);
        }
        $values = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'string', 'email', 'max:255', $uniqueEmail],
            'role' => ['required', Rule::in(['admin', 'member'])],
            'active' => ['required', 'boolean'],
            'permissions' => ['present', 'array:'.implode(',', config('sia.pages'))],
            'permissions.*' => ['required', Rule::in(['view', 'edit'])],
            'password' => ['bail', $user ? 'nullable' : 'required', 'string', 'min:12', 'max:72', function ($attribute, $value, $fail): void {
                if (strlen($value) > 72) {
                    $fail('Kata sandi tidak boleh melebihi 72 byte.');
                }
                if (str_contains($value, "\0")) {
                    $fail('Kata sandi mengandung karakter yang tidak valid.');
                }
            }],
        ]);

        if (empty($values['password'])) {
            unset($values['password']);
        } else {
            $values['password'] = Hash::make($values['password']);
        }
        if ($values['role'] === 'admin') {
            $values['permissions'] = [];
        }

        return $values;
    }
}
