<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class SiaAccountsTest extends TestCase
{
    use RefreshDatabase;

    public function test_login_creates_a_session_and_logout_ends_it(): void
    {
        $this->getJson('/api/auth/me')->assertUnauthorized();
        $this->getJson('/api/auth/csrf')->assertOk()->assertJsonStructure(['token']);
        $user = User::factory()->create(['email' => 'staf@example.com', 'permissions' => ['quotation' => 'view']]);

        $this->postJson('/api/auth/login', ['email' => 'STAF@example.com', 'password' => 'password'])
            ->assertOk()->assertJsonPath('user.email', 'staf@example.com')
            ->assertJsonPath('user.permissions.quotation', 'view')->assertJsonMissingPath('user.password');
        $this->assertAuthenticatedAs($user);
        $this->getJson('/api/auth/me')->assertOk()->assertJsonPath('user.role', 'member');
        $this->getJson('/api/accounts')->assertForbidden();
        $this->postJson('/api/accounts', [])->assertForbidden();
        $this->putJson('/api/accounts/'.$user->id, [])->assertForbidden();
        $this->postJson('/api/auth/logout')->assertNoContent();
        $this->getJson('/api/auth/me')->assertUnauthorized();
    }

    public function test_admin_can_create_edit_and_disable_an_account(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $account = [
            'name' => 'Staf Penjualan', 'email' => 'staf@example.com', 'role' => 'member', 'active' => true,
            'password' => 'satu sandi yang panjang', 'permissions' => ['sales-invoice' => 'edit', 'quotation' => 'view'],
        ];

        $this->getJson('/api/accounts')->assertUnauthorized();
        $saved = $this->actingAs($admin)->postJson('/api/accounts', $account)->assertCreated()
            ->assertJsonPath('user.permissions.sales-invoice', 'edit')->assertJsonMissingPath('user.password');
        $member = User::findOrFail($saved->json('user.id'));
        $this->assertTrue(Hash::check($account['password'], $member->password));
        $this->getJson('/api/accounts')->assertOk()->assertJsonCount(2, 'users');

        unset($account['password']);
        $this->putJson('/api/accounts/'.$member->id, [...$account, 'active' => false, 'permissions' => ['sales-order' => 'view']])
            ->assertOk()->assertJsonPath('user.active', false)->assertJsonPath('user.permissions.sales-order', 'view');
        $this->assertSame($member->password, $member->fresh()->password);
        $this->actingAs($member->fresh())->getJson('/api/auth/me')->assertUnauthorized();
        $this->postJson('/api/auth/login', ['email' => $account['email'], 'password' => 'satu sandi yang panjang'])->assertUnauthorized();
    }

    public function test_privileged_pages_and_self_demotion_are_rejected(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $account = ['name' => 'Staf', 'email' => 'staf@example.com', 'role' => 'member', 'active' => true, 'password' => 'sandi yang cukup panjang'];
        $this->actingAs($admin)->postJson('/api/accounts', [...$account, 'permissions' => ['pengguna' => 'edit']])
            ->assertUnprocessable()->assertJsonValidationErrors('permissions');
        $this->postJson('/api/accounts', [...$account, 'permissions' => ['quotation' => 'export']])
            ->assertUnprocessable()->assertJsonValidationErrors('permissions.quotation');
        $this->putJson('/api/accounts/'.$admin->id, [...$account, 'email' => $admin->email, 'permissions' => []])
            ->assertUnprocessable()->assertJsonValidationErrors('role');
        $this->assertSame('admin', $admin->fresh()->role);
    }

    public function test_passwords_which_look_like_hashes_are_treated_as_plain_text(): void
    {
        $password = Hash::make('an existing credential');
        $admin = User::factory()->create(['role' => 'admin']);
        $account = ['name' => 'Staf', 'email' => 'staf@example.com', 'role' => 'member', 'active' => true, 'permissions' => []];
        $this->actingAs($admin)->postJson('/api/accounts', [...$account, 'password' => "contains-\0-a-null"])
            ->assertUnprocessable()->assertJsonValidationErrors('password');
        $saved = $this->postJson('/api/accounts', [...$account, 'password' => $password])->assertCreated();
        $this->assertTrue(Hash::check($password, User::findOrFail($saved->json('user.id'))->password));
    }

    public function test_session_writes_require_csrf_protection(): void
    {
        $this->app->instance('env', 'local');
        $user = User::factory()->create();
        $credentials = ['email' => $user->email, 'password' => 'password'];

        $this->postJson('/api/auth/login', $credentials)->assertStatus(419);
        $this->withSession(['_token' => 'sia-test-token'])
            ->postJson('/api/auth/login', $credentials, ['X-CSRF-TOKEN' => 'sia-test-token'])
            ->assertOk()->assertCookie(config('session.cookie'));
        $this->postJson('/api/auth/logout')->assertStatus(419);
    }

    public function test_console_command_bootstraps_the_first_administrator(): void
    {
        $this->artisan('sia:admin', ['email' => 'owner@example.com'])
            ->expectsQuestion('Kata sandi baru (minimal 12 karakter)', 'kata sandi pemilik yang panjang')
            ->expectsQuestion('Ulangi kata sandi', 'kata sandi pemilik yang panjang')
            ->assertSuccessful();
        $user = User::where('email', 'owner@example.com')->firstOrFail();
        $this->assertTrue($user->isAdministrator());
        $this->assertTrue(Hash::check('kata sandi pemilik yang panjang', $user->password));
        $this->artisan('sia:admin', ['email' => 'lain@example.com'])->assertFailed();
    }

    public function test_administrator_can_log_in_with_a_password_reset_from_the_console(): void
    {
        $admin = User::factory()->create(['email' => 'owner@example.com', 'role' => 'admin']);
        $password = 'kata sandi pemilik yang baru';

        $this->artisan('sia:reset-password', ['email' => 'OWNER@example.com'])
            ->expectsQuestion('Kata sandi baru (minimal 12 karakter)', $password)
            ->expectsQuestion('Ulangi kata sandi', 'konfirmasi yang berbeda')
            ->assertFailed();
        $this->assertSame($admin->password, $admin->fresh()->password);

        $this->artisan('sia:reset-password', ['email' => 'OWNER@example.com'])
            ->expectsQuestion('Kata sandi baru (minimal 12 karakter)', $password)
            ->expectsQuestion('Ulangi kata sandi', $password)
            ->assertSuccessful();

        $this->postJson('/api/auth/login', ['email' => $admin->email, 'password' => 'password'])->assertUnauthorized();
        $this->postJson('/api/auth/login', ['email' => $admin->email, 'password' => $password])
            ->assertOk()->assertJsonPath('user.id', $admin->id)->assertJsonPath('user.role', 'admin');
    }
}
