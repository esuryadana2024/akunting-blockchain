<?php

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

$promptForSiaPassword = static function (Command $command): ?string {
    $password = $command->secret('Kata sandi baru (minimal 12 karakter)', false);
    if (! is_string($password) || Str::length($password) < 12 || strlen($password) > 72 || str_contains($password, "\0")) {
        $command->error('Gunakan kata sandi yang valid dengan minimal 12 karakter dan maksimal 72 byte.');

        return null;
    }
    if ($password !== $command->secret('Ulangi kata sandi', false)) {
        $command->error('Kata sandi tidak cocok.');

        return null;
    }

    return $password;
};

Artisan::command('sia:admin {email} {--name=Administrator}', function () use ($promptForSiaPassword): int {
    if (User::where('role', 'admin')->where('active', true)->exists()) {
        $this->error('Administrator aktif sudah tersedia. Kelola akun dari halaman Pengguna dan Hak Akses.');

        return 1;
    }

    $validator = Validator::make([
        'name' => trim($this->option('name')),
        'email' => Str::lower(trim($this->argument('email'))),
    ], [
        'name' => ['required', 'string', 'max:120'],
        'email' => ['required', 'email', 'max:255', 'unique:users,email'],
    ]);
    if ($validator->fails()) {
        $this->error($validator->errors()->first());

        return 1;
    }

    $password = $promptForSiaPassword($this);
    if ($password === null) {
        return 1;
    }

    User::create([...$validator->validated(), 'password' => Hash::make($password), 'role' => 'admin']);
    $this->info('Administrator SIA berhasil dibuat.');

    return 0;
})->purpose('Buat administrator pertama untuk SIA UMKM');

Artisan::command('sia:reset-password {email}', function () use ($promptForSiaPassword): int {
    $administrator = User::where('email', Str::lower(trim($this->argument('email'))))
        ->where('role', 'admin')->where('active', true)->first();

    if (! $administrator) {
        $this->error('Administrator aktif dengan email tersebut tidak ditemukan.');

        return 1;
    }

    $password = $promptForSiaPassword($this);
    if ($password === null) {
        return 1;
    }

    $administrator->update(['password' => Hash::make($password)]);
    $this->info('Kata sandi administrator berhasil diperbarui.');

    return 0;
})->purpose('Atur ulang kata sandi administrator aktif SIA UMKM');
