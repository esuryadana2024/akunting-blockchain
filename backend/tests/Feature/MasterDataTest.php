<?php

namespace Tests\Feature;

use App\Models\MasterRecord;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class MasterDataTest extends TestCase
{
    use RefreshDatabase;

    public function test_master_data_respects_session_and_page_permissions(): void
    {
        $this->getJson('/api/master-data/pelanggan')->assertUnauthorized();
        $this->postJson('/api/master-data/pelanggan', [])->assertUnauthorized();

        $member = User::factory()->create(['permissions' => ['pelanggan' => 'view', 'pemasok' => 'edit']]);
        $this->actingAs($member)->getJson('/api/master-data/pelanggan')->assertOk()->assertJsonPath('data', []);
        $this->postJson('/api/master-data/pelanggan', [])->assertForbidden();
        $this->putJson('/api/master-data/pelanggan/unknown', [])->assertForbidden();
        $this->getJson('/api/master-data/pemasok')->assertOk();
        $this->getJson('/api/master-data/produk')->assertForbidden();
        $this->getJson('/api/master-data/inventory-item')->assertForbidden();
        $this->getJson('/api/master-data/jurnal-umum')->assertNotFound();
        $this->getJson('/api/master-data/pelanggan/unknown')->assertNotFound();

        $this->actingAs(User::factory()->create(['active' => false, 'role' => 'admin']))
            ->getJson('/api/master-data/pelanggan')->assertUnauthorized();
    }

    public function test_records_persist_across_sessions_and_updates_keep_the_same_id(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $contact = ['code' => 'PLG-10', 'name' => 'Toko Suka', 'email' => 'kontak@example.com'];

        $id = $this->actingAs($admin)->postJson('/api/master-data/pelanggan', ['values' => $contact])
            ->assertCreated()->assertJsonPath('data.values.name', 'Toko Suka')->json('data.id');
        $this->putJson('/api/master-data/pelanggan/'.$id, ['values' => [...$contact, 'name' => 'Toko Baru']])
            ->assertOk()->assertJsonPath('data.id', $id)->assertJsonPath('data.values.name', 'Toko Baru');
        $this->postJson('/api/auth/logout')->assertNoContent();
        $this->getJson('/api/master-data/pelanggan/'.$id)->assertUnauthorized();

        $editor = User::factory()->create(['permissions' => ['pelanggan' => 'edit', 'pemasok' => 'edit']]);
        $this->postJson('/api/auth/login', ['email' => $editor->email, 'password' => 'password'])->assertOk();
        $this->getJson('/api/master-data/pelanggan')->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $id);
        $this->getJson('/api/master-data/pelanggan/'.$id)->assertOk()->assertJsonPath('data.values.name', 'Toko Baru');
        $this->getJson('/api/master-data/pemasok/'.$id)->assertNotFound();
        $this->postJson('/api/master-data/pelanggan', ['values' => [...$contact, 'code' => '  plg-10  ']])
            ->assertUnprocessable()->assertJsonValidationErrors('values.code');
        $this->postJson('/api/master-data/pemasok', ['values' => $contact])->assertCreated();
    }

    public function test_lists_return_a_cursor_for_the_next_page(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'admin']));
        $first = $this->createRecord('kategori-inventory', ['code' => 'BAHAN', 'name' => 'Bahan baku']);
        $second = $this->createRecord('kategori-inventory', ['code' => 'JADI', 'name' => 'Barang jadi']);

        $page = $this->getJson('/api/master-data/kategori-inventory?per_page=1')->assertOk()->assertJsonCount(1, 'data');
        $next = $page->json('meta.next_cursor');
        $last = $this->getJson('/api/master-data/kategori-inventory?per_page=1&cursor='.urlencode($next))
            ->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('meta.next_cursor', null);
        $this->assertEqualsCanonicalizing([$first, $second], [$page->json('data.0.id'), $last->json('data.0.id')]);
        $this->getJson('/api/master-data/kategori-inventory?cursor=invalid')->assertUnprocessable();
        $this->getJson('/api/master-data/kategori-inventory?per_page=1000')->assertUnprocessable();
    }

    public function test_codes_that_expand_when_lowercased_fit_the_database_limit(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'admin']));
        $this->postJson('/api/master-data/pelanggan', [
            'values' => ['code' => str_repeat('İ', 100), 'name' => 'Pelanggan'],
        ])->assertUnprocessable()->assertJsonValidationErrors('values.code');
        $this->assertDatabaseMissing('master_records', ['resource' => 'pelanggan']);
    }

    public function test_profile_is_a_single_business_record_with_fixed_currency(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'admin']));
        $profile = ['name' => 'Toko Pagi', 'owner' => 'Pengelola', 'address' => 'Makassar', 'currency' => 'IDR'];

        $this->getJson('/api/master-data/profil-usaha')->assertOk()->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', 'business')->assertJsonPath('data.0.values.name', '');
        $this->putJson('/api/master-data/profil-usaha/business', ['values' => $profile])
            ->assertOk()->assertJsonPath('data.values.name', 'Toko Pagi');
        $this->postJson('/api/master-data/profil-usaha', ['values' => $profile])->assertUnprocessable();
        $this->putJson('/api/master-data/profil-usaha/another', ['values' => $profile])->assertNotFound();
        $this->putJson('/api/master-data/profil-usaha/business', ['values' => [...$profile, 'currency' => 'USD']])
            ->assertUnprocessable()->assertJsonValidationErrors('values.currency');
        $this->getJson('/api/master-data/profil-usaha/business')->assertJsonPath('data.values.name', 'Toko Pagi');
    }

    public function test_account_classification_and_cash_account_links_remain_valid(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'admin']));
        $cash = ['code' => '1110', 'name' => 'Akun tunai baru', 'kind' => 'Aset'];
        $id = $this->createRecord('daftar-akun', $cash);
        $bank = ['code' => 'BANK-2', 'name' => 'Kas cabang', 'type' => 'Kas', 'accountId' => $id];

        $this->putJson('/api/master-data/daftar-akun/penjualan', ['values' => ['code' => '4101', 'name' => 'Penjualan', 'kind' => 'Aset']])
            ->assertUnprocessable()->assertJsonValidationErrors('values.kind');
        foreach (['piutang', 'persediaan', 'penjualan', 'missing'] as $invalidAccount) {
            $this->postJson('/api/master-data/rekening', ['values' => [...$bank, 'accountId' => $invalidAccount]])
                ->assertUnprocessable()->assertJsonValidationErrors('values.accountId');
        }
        $linked = $this->createRecord('rekening', $bank);
        $this->postJson('/api/master-data/rekening', ['values' => [...$bank, 'code' => 'BANK-3']])
            ->assertUnprocessable()->assertJsonValidationErrors('values.accountId');
        $this->putJson('/api/master-data/rekening/'.$linked, ['values' => [...$bank, 'accountId' => 'bank']])
            ->assertUnprocessable()->assertJsonValidationErrors('values.accountId');
        $this->putJson('/api/master-data/daftar-akun/'.$id, ['values' => [...$cash, 'kind' => 'Beban']])
            ->assertUnprocessable()->assertJsonValidationErrors('values.kind');
        $this->putJson('/api/master-data/daftar-akun/'.$id, ['values' => [...$cash, 'name' => 'Kas kedua']])
            ->assertOk()->assertJsonPath('data.id', $id);
    }

    public function test_stock_product_and_its_composition_require_catalog_references(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'admin']));
        $category = $this->createRecord('kategori-inventory', ['code' => 'BAHAN', 'name' => 'Bahan baku']);
        $unit = $this->createRecord('satuan-barang', ['code' => 'pcs', 'name' => 'Unit']);
        $otherUnit = $this->createRecord('satuan-barang', ['code' => 'pak', 'name' => 'Pak']);
        $warehouse = $this->createRecord('gudang', ['code' => 'UTM', 'name' => 'Utama', 'location' => 'Makassar']);
        $item = [
            'categoryId' => $category, 'unitId' => $unit, 'warehouseId' => $warehouse,
            'inventoryAccountId' => 'persediaan', 'unitCost' => 15000, 'minimum' => 0,
        ];
        $this->postJson('/api/master-data/inventory-item', ['values' => [...$item, 'name' => 'Bahan', 'code' => 'ITM-01', 'unitId' => 'missing']])
            ->assertUnprocessable()->assertJsonValidationErrors('values.unitId');
        $finished = $this->createRecord('inventory-item', [...$item, 'name' => 'Barang jadi', 'code' => 'ITM-01']);
        $material = $this->createRecord('inventory-item', [...$item, 'name' => 'Bahan', 'code' => 'ITM-02']);
        $product = ['code' => 'PRD-01', 'name' => 'Produk', 'price' => 20000, 'itemId' => $finished];
        $line = ['itemId' => $material, 'quantity' => 0.5, 'unitId' => $unit];

        $this->postJson('/api/master-data/produk', ['values' => [...$product, 'itemId' => 'missing']])
            ->assertUnprocessable()->assertJsonValidationErrors('values.itemId');
        $this->postJson('/api/master-data/produk', ['values' => [...$product, 'cogsAccountId' => 'bank']])
            ->assertUnprocessable()->assertJsonValidationErrors('values.cogsAccountId');
        $this->postJson('/api/master-data/produk', ['values' => $product, 'lines' => [[...$line, 'itemId' => $finished]]])
            ->assertUnprocessable()->assertJsonValidationErrors('lines.0.itemId');
        $this->postJson('/api/master-data/produk', ['values' => $product, 'lines' => [[...$line, 'itemId' => 'missing']]])
            ->assertUnprocessable()->assertJsonValidationErrors('lines.0.itemId');
        $this->postJson('/api/master-data/produk', ['values' => $product, 'lines' => [[...$line, 'unitId' => $otherUnit]]])
            ->assertUnprocessable()->assertJsonValidationErrors('lines.0.unitId');
        $this->postJson('/api/master-data/produk', ['values' => $product, 'lines' => [$line, $line]])
            ->assertUnprocessable()->assertJsonValidationErrors('lines.1.itemId');

        $id = $this->postJson('/api/master-data/produk', ['values' => $product, 'lines' => [$line]])
            ->assertCreated()->assertJsonPath('data.values.cogsAccountId', 'hpp')->assertJsonPath('data.lines.0.quantity', 0.5)
            ->json('data.id');
        $this->putJson('/api/master-data/produk/'.$id, ['values' => ['code' => 'PRD-01', 'name' => 'Produk baru', 'price' => 20000]])
            ->assertOk()->assertJsonPath('data.values.itemId', $finished)->assertJsonPath('data.lines.0.itemId', $material);
        $this->putJson('/api/master-data/inventory-item/'.$material, ['values' => [...$item, 'code' => 'ITM-02', 'name' => 'Bahan', 'unitId' => $otherUnit]])
            ->assertUnprocessable()->assertJsonValidationErrors('values.unitId');
        $this->putJson('/api/master-data/produk/'.$id, ['values' => [...$product, 'itemId' => ''], 'lines' => []])
            ->assertOk()->assertJsonPath('data.values.itemId', '')->assertJsonPath('data.lines', []);
    }

    public function test_service_product_accepts_no_inventory_item_and_rejects_composition(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'admin']));
        $service = ['code' => 'JASA-01', 'name' => 'Jasa', 'price' => 20000, 'itemId' => ''];

        $this->postJson('/api/master-data/produk', ['values' => $service, 'lines' => [['itemId' => 'material', 'quantity' => 1, 'unitId' => 'unit']]])
            ->assertUnprocessable()->assertJsonValidationErrors('lines');
        $this->postJson('/api/master-data/produk', ['values' => [...$service, 'salesAccountId' => 'hpp']])
            ->assertUnprocessable()->assertJsonValidationErrors('values.salesAccountId');
        $this->postJson('/api/master-data/produk', ['values' => $service])
            ->assertCreated()->assertJsonPath('data.values.salesAccountId', 'penjualan')->assertJsonPath('data.lines', []);
    }

    public function test_product_supports_description_and_image_url(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'admin']));
        $values = [
            'code' => 'PRD-IMG', 'name' => 'Produk bergambar', 'description' => 'Deskripsi produk uji',
            'imageUrl' => 'https://cdn.example.test/products/uji.jpg', 'price' => 25000,
        ];
        $id = $this->postJson('/api/master-data/produk', ['values' => $values])
            ->assertCreated()->assertJsonPath('data.values.description', $values['description'])
            ->assertJsonPath('data.values.imageUrl', $values['imageUrl'])->json('data.id');
        $this->putJson('/api/master-data/produk/'.$id, ['values' => [...$values, 'imageUrl' => '/storage/products/uji.webp']])
            ->assertOk()->assertJsonPath('data.values.imageUrl', '/storage/products/uji.webp');
        $this->putJson('/api/master-data/produk/'.$id, ['values' => [...$values, 'imageUrl' => 'javascript:alert(1)']])
            ->assertUnprocessable()->assertJsonValidationErrors('values.imageUrl');
        $this->getJson('/api/master-data/produk/'.$id)->assertOk()
            ->assertJsonPath('data.values.description', $values['description']);
    }

    public function test_product_image_is_uploaded_to_public_storage_and_returns_a_url(): void
    {
        Storage::fake('public');
        $this->actingAs(User::factory()->create(['role' => 'admin']));

        $response = $this->post('/api/master-data/produk/image', [
            'image' => UploadedFile::fake()->image('produk.png', 600, 400),
        ]);

        $response->assertCreated()->assertJsonStructure(['data' => ['path', 'url']]);
        $path = $response->json('data.path');
        $this->assertStringStartsWith('/storage/products/', $path);
        Storage::disk('public')->assertExists(substr($path, strlen('/storage/')));

        $product = $this->postJson('/api/master-data/produk', ['values' => [
            'code' => 'PRD-UPLOAD', 'name' => 'Produk upload', 'price' => 10000,
            'imageUrl' => $response->json('data.url'),
        ]])->assertCreated();
        $this->assertDatabaseHas('master_records', [
            'id' => $product->json('data.id'),
            'resource' => 'produk',
        ]);
        $this->assertSame($response->json('data.url'), $product->json('data.values.imageUrl'));
        $this->assertSame($response->json('data.url'), MasterRecord::find($product->json('data.id'))->values['imageUrl']);
    }

    public function test_product_image_upload_rejects_unsupported_files(): void
    {
        Storage::fake('public');
        $this->actingAs(User::factory()->create(['role' => 'admin']));

        $this->post('/api/master-data/produk/image', [
            'image' => UploadedFile::fake()->create('produk.pdf', 100, 'application/pdf'),
        ])->assertUnprocessable()->assertJsonValidationErrors('image');
    }

    public function test_product_update_recovers_from_a_stale_local_id(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'admin']));
        $localId = '31959535-a2b1-4ef3-a85c-dc5f4eced016';
        $values = ['code' => 'PRD-STALE', 'name' => 'Produk lama', 'price' => 10000];

        $this->putJson('/api/master-data/produk/'.$localId, ['values' => [...$values, 'name' => 'Produk diperbarui']])
            ->assertCreated()->assertJsonPath('data.id', $localId)
            ->assertJsonPath('data.values.name', 'Produk diperbarui');

        $serverId = $this->postJson('/api/master-data/produk', ['values' => [
            'code' => 'PRD-MATCH', 'name' => 'Produk server', 'price' => 12000,
        ]])->assertCreated()->json('data.id');
        $this->putJson('/api/master-data/produk/af2fd1d1-7da5-4b9d-b3f0-8c4ce4584f04', ['values' => [
            'code' => 'PRD-MATCH', 'name' => 'Produk server diperbarui', 'price' => 13000,
        ]])->assertOk()->assertJsonPath('data.id', $serverId)
            ->assertJsonPath('data.values.name', 'Produk server diperbarui');
    }

    public function test_product_image_metadata_update_works_without_local_inventory_references(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'admin']));

        $this->putJson('/api/master-data/produk/31959535-a2b1-4ef3-a85c-dc5f4eced016/image', ['values' => [
            'code' => 'PRD-META', 'name' => 'Produk gambar', 'description' => 'Keterangan baru',
            'imageUrl' => '/storage/products/gambar.webp', 'price' => 15000,
        ]])->assertCreated()->assertJsonPath('data.values.imageUrl', '/storage/products/gambar.webp')
            ->assertJsonPath('data.values.description', 'Keterangan baru');
    }

    public function test_asset_register_validates_optional_metadata_and_rejects_ledger_fields(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'admin']));
        $asset = ['code' => 'AST-01', 'name' => 'Komputer', 'date' => '2025-02-01', 'cost' => 5000000, 'residual' => 100000, 'usefulMonths' => 36];

        $this->postJson('/api/master-data/master-aset', ['values' => [...$asset, 'residual' => 6000000]])
            ->assertUnprocessable()->assertJsonValidationErrors('values.residual');
        $this->postJson('/api/master-data/master-aset', ['values' => [...$asset, 'bankId' => 'bank']])
            ->assertUnprocessable()->assertJsonValidationErrors('values');
        $this->postJson('/api/master-data/master-aset', ['values' => $asset])
            ->assertCreated()->assertJsonPath('data.values.cost', 5000000);
        $this->postJson('/api/master-data/master-aset', ['values' => ['code' => 'AST-02', 'name' => 'Kursi']])
            ->assertCreated();
    }

    private function createRecord(string $resource, array $values): string
    {
        return $this->postJson('/api/master-data/'.$resource, ['values' => $values])->assertCreated()->json('data.id');
    }
}
