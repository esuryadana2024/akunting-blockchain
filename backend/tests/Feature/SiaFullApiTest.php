<?php

namespace Tests\Feature;

use App\Models\User;
use App\Support\SiaStateStore;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use Tests\TestCase;

class SiaFullApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_each_accounting_menu_is_available_to_an_administrator(): void
    {
        $this->getJson('/api/sia/menu')->assertUnauthorized();
        $this->getJson('/api/sia/dashboard')->assertUnauthorized();
        $this->postJson('/api/sia/quotation', [])->assertUnauthorized();

        $this->signInAsAdmin();
        $manifest = $this->getJson('/api/sia/menu')->assertOk();
        $menus = [
            'dashboard', 'profil-usaha', 'daftar-akun', 'pelanggan', 'pemasok', 'rekening', 'produk',
            'kategori-inventory', 'satuan-barang', 'gudang', 'master-aset',
            'quotation', 'sales-order', 'sales-invoice', 'sales-payment', 'sales-return',
            'pembelian-tunai', 'pembelian-kredit', 'pembayaran-pemasok', 'riwayat-pembelian',
            'inventory-item', 'conversion', 'purchase-order', 'good-receive', 'stock-card', 'stock-opname', 'production',
            'jurnal-umum', 'jurnal-transaksi', 'penerimaan-kas', 'pengeluaran-kas', 'transfer-rekening',
            'rekonsiliasi-bank', 'buku-besar', 'neraca-saldo', 'jurnal-penyesuaian', 'tutup-buku',
            'daftar-aset', 'penambahan-aset', 'penyusutan', 'pelepasan-aset', 'riwayat-aset',
            'posisi-keuangan', 'laba-rugi', 'catatan-laporan', 'laporan-penjualan', 'laporan-pembelian',
            'laporan-piutang', 'laporan-utang', 'laporan-persediaan', 'laporan-kartu-stok', 'laporan-stock-opname',
            'laporan-produksi', 'laporan-kas-bank', 'cetak-ekspor',
            'periode-akuntansi', 'saldo-awal', 'pengaturan-pajak', 'pengguna', 'cadangkan-data', 'riwayat-aktivitas',
        ];

        foreach ($menus as $menu) {
            $manifest->assertJsonFragment(['key' => $menu]);
            $response = $this->getJson('/api/sia/'.$menu);
            $this->assertSame(200, $response->status(), $menu.' returned '.$response->getContent());
        }

        $this->getJson('/api/sia/daftar-akun/kas')->assertOk()->assertJsonPath('data.values.code', '1101');
        $this->getJson('/api/sia/menu-tidak-ada')->assertNotFound();
    }

    public function test_member_needs_edit_access_to_both_sides_of_a_cross_menu_action(): void
    {
        $this->signInAsAdmin();
        $form = $this->quotationForm();
        $this->postJson('/api/sia/quotation', $form)->assertCreated();
        $quotation = $this->onlyRecord('quotation');
        $id = $quotation['id'];
        $this->postJson('/api/sia/quotation/'.$id.'/actions/terima-penawaran', [])->assertSuccessful();

        $this->actingAs(User::factory()->create([
            'permissions' => ['quotation' => 'view', 'sales-order' => 'edit', 'laporan-penjualan' => 'view'],
        ]));
        $this->getJson('/api/sia/menu')->assertOk()->assertJsonFragment(['key' => 'quotation'])
            ->assertJsonMissing(['key' => 'sales-invoice'])->assertJsonMissing(['key' => 'cadangkan-data']);
        $this->getJson('/api/sia/quotation/'.$id)->assertOk()->assertJsonPath('data.values.status', 'Diterima');
        $this->postJson('/api/sia/quotation', $form)->assertForbidden();
        $this->postJson('/api/sia/quotation/'.$id.'/actions/buat-pesanan', [])->assertForbidden();
        $this->getJson('/api/sia/sales-invoice')->assertForbidden();
        $this->getJson('/api/sia/pengguna')->assertForbidden();
        $this->getJson('/api/sia/cadangkan-data')->assertForbidden();
        $this->getJson('/api/sia/laporan-penjualan/export')->assertOk();

        $this->actingAs(User::factory()->create([
            'permissions' => ['quotation' => 'edit', 'sales-order' => 'view'],
        ]));
        $this->postJson('/api/sia/quotation/form', [
            'formOperation' => 'action', 'id' => $id, 'action' => 'buat-pesanan',
        ])->assertForbidden();
        $this->postJson('/api/sia/quotation/'.$id.'/actions/buat-pesanan', [])->assertForbidden();
        $this->getJson('/api/sia/sales-order')->assertOk()->assertJsonCount(0, 'data');

        $this->actingAs(User::factory()->create([
            'permissions' => ['quotation' => 'edit', 'sales-order' => 'edit'],
        ]));
        $this->postJson('/api/sia/quotation/'.$id.'/actions/buat-pesanan', [
            'values' => ['date' => $form['values']['date']],
        ])->assertSuccessful();
        $this->assertSame($id, $this->onlyRecord('sales-order')['values']['quotationId']);

        $this->actingAs(User::factory()->create(['active' => false, 'role' => 'admin']))
            ->getJson('/api/sia/menu')->assertUnauthorized();
    }

    public function test_quotation_through_payment_persists_tax_discounts_and_balanced_postings(): void
    {
        $this->signInAsAdmin();
        $form = $this->quotationForm();
        $account = $this->createMaster('rekening', ['code' => 'KAS-01', 'name' => 'Kas utama', 'type' => 'Kas', 'accountId' => 'kas']);
        $date = $form['values']['date'];

        $this->postJson('/api/sia/quotation/form', ['formOperation' => 'create', ...$form])->assertOk()
            ->assertJsonStructure(['data' => ['fields', 'values', 'lines', 'preview']]);
        $this->postJson('/api/sia/quotation', $form)->assertCreated();
        $quotation = $this->onlyRecord('quotation');
        $quotationId = $quotation['id'];
        $this->assertSame(22000, $quotation['values']['amount']);
        $this->getJson('/api/sia/quotation/'.$quotationId.'/document')->assertOk();
        $this->postJson('/api/sia/quotation/'.$quotationId.'/actions/terima-penawaran', [])->assertSuccessful();
        $this->postJson('/api/sia/quotation/'.$quotationId.'/actions/buat-pesanan', [
            'values' => ['date' => $date, 'discountValue' => 10],
        ])->assertSuccessful();
        $order = $this->onlyRecord('sales-order');
        $this->assertSame($quotationId, $order['values']['quotationId']);
        $this->assertSame([2000, 1800, 19800], [
            $order['values']['orderDiscount'], $order['values']['taxAmount'], $order['values']['amount'],
        ]);

        $invoiceValues = ['date' => $date, 'code' => 'INV-API', 'discountValue' => 10];
        $invoiceForm = $this->postJson('/api/sia/sales-order/form', [
            'formOperation' => 'action', 'id' => $order['id'], 'action' => 'buat-invoice', 'values' => $invoiceValues,
        ])->assertOk();
        $lineId = $invoiceForm->json('data.lines.0.sourceLineId');
        $this->assertIsString($lineId);
        $invoiceAction = '/api/sia/sales-order/'.$order['id'].'/actions/buat-invoice';

        $this->postJson($invoiceAction, [
            'values' => $invoiceValues, 'lines' => [['sourceLineId' => $lineId, 'quantity' => 3]],
        ])->assertUnprocessable();
        $this->getJson('/api/sia/sales-invoice')->assertOk()->assertJsonCount(0, 'data');
        $this->getJson('/api/sia/jurnal-transaksi')->assertOk()->assertJsonCount(0, 'data');

        $this->postJson($invoiceAction, [
            'values' => $invoiceValues, 'lines' => [['sourceLineId' => $lineId, 'quantity' => 2]],
        ])->assertSuccessful();
        $invoice = $this->onlyRecord('sales-invoice');
        $invoiceId = $invoice['id'];
        $this->assertSame($order['id'], $invoice['values']['orderId']);
        $this->assertSame([1800, 16200, 1620, 17820], [
            $invoice['values']['invoiceDiscount'], $invoice['values']['taxBase'], $invoice['values']['taxAmount'], $invoice['values']['balance'],
        ]);
        $this->assertPosting('sales-invoice', [
            'piutang' => [17820, 0], 'penjualan' => [0, 16200], 'utang-pajak-penjualan' => [0, 1620],
        ]);

        $payment = ['values' => ['date' => $date, 'accountId' => $account, 'amount' => 17821]];
        $paymentAction = '/api/sia/sales-invoice/'.$invoiceId.'/actions/catat-pembayaran';
        $this->postJson($paymentAction, $payment)->assertUnprocessable();
        $this->getJson('/api/sia/sales-payment')->assertOk()->assertJsonCount(0, 'data');
        $this->getJson('/api/sia/jurnal-transaksi')->assertOk()->assertJsonCount(1, 'data');
        $this->getJson('/api/sia/sales-invoice/'.$invoiceId)->assertOk()->assertJsonPath('data.values.balance', 17820);

        $payment['values']['amount'] = 17820;
        $this->postJson($paymentAction, $payment)->assertSuccessful();
        $this->assertSame($invoiceId, $this->onlyRecord('sales-payment')['values']['invoiceId']);
        $this->getJson('/api/sia/sales-invoice/'.$invoiceId)->assertOk()
            ->assertJsonPath('data.values.balance', 0)->assertJsonPath('data.values.status', 'Lunas');
        $this->assertPosting('sales-payment', ['kas' => [17820, 0], 'piutang' => [0, 17820]]);

        $query = http_build_query(['filters' => ['customerId' => $form['values']['customerId']]]);
        $this->getJson('/api/sia/laporan-penjualan?'.$query)->assertOk()->assertJsonPath('data.0.id', $invoiceId);
        $csv = $this->get('/api/sia/laporan-penjualan/export?'.$query)->assertOk();
        $this->assertStringStartsWith('text/csv', $csv->headers->get('Content-Type', ''));
        $this->assertStringContainsString('"INV-API","Toko Pagi",17820', $csv->getContent());
    }

    public function test_purchase_receipt_and_credit_bill_post_without_counting_stock_twice(): void
    {
        $this->signInAsAdmin();
        $category = $this->createMaster('kategori-inventory', ['code' => 'MAT', 'name' => 'Bahan']);
        $unit = $this->createMaster('satuan-barang', ['code' => 'pcs', 'name' => 'Unit']);
        $warehouse = $this->createMaster('gudang', ['code' => 'UTM', 'name' => 'Gudang Utama', 'location' => 'Makassar']);
        $supplier = $this->createMaster('pemasok', ['code' => 'P-001', 'name' => 'Pemasok uji']);
        $item = $this->createMaster('inventory-item', [
            'code' => 'ITM-01', 'name' => 'Bahan uji', 'categoryId' => $category, 'unitId' => $unit,
            'warehouseId' => $warehouse, 'inventoryAccountId' => 'persediaan', 'unitCost' => 5000, 'minimum' => 0,
        ]);
        $date = $this->transactionDate();

        $this->postJson('/api/sia/purchase-order', [
            'values' => ['date' => $date, 'supplierId' => $supplier, 'warehouseId' => $warehouse],
            'lines' => [['itemId' => $item, 'unitId' => $unit, 'quantity' => 4, 'unitPrice' => 5000]],
        ])->assertCreated();
        $order = $this->onlyRecord('purchase-order');
        $this->postJson('/api/sia/purchase-order/'.$order['id'].'/actions/terima-barang', [
            'values' => ['date' => $date],
            'lines' => [['sourceLineId' => $order['lines'][0]['lineId'], 'quantity' => 4]],
        ])->assertSuccessful();
        $receipt = $this->onlyRecord('good-receive');
        $this->assertSame(20000, $receipt['values']['amount']);
        $this->assertPosting('good-receive', ['persediaan' => [20000, 0], 'penerimaan-belum-ditagih' => [0, 20000]]);
        $action = '/api/sia/good-receive/'.$receipt['id'].'/actions/buat-pembelian-kredit';
        $this->postJson($action, ['values' => ['date' => $date]])->assertSuccessful();
        $bill = $this->onlyRecord('pembelian-kredit');
        $this->assertSame($receipt['id'], $bill['values']['receiptId']);
        $this->assertSame(20000, $bill['values']['balance']);
        $this->assertPosting('pembelian-kredit', ['penerimaan-belum-ditagih' => [20000, 0], 'utang' => [0, 20000]]);
        $this->getJson('/api/sia/good-receive/'.$receipt['id'])->assertOk()
            ->assertJsonPath('data.values.billId', $bill['id'])->assertJsonPath('data.values.status', 'Ditagih');
        $this->getJson('/api/sia/stock-card')->assertOk()->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.values.itemId', $item)->assertJsonPath('data.0.values.balance', 4);

        $pack = $this->createMaster('satuan-barang', ['code' => 'pak', 'name' => 'Pak']);
        $finished = $this->createMaster('inventory-item', [
            'code' => 'ITM-02', 'name' => 'Barang jadi', 'categoryId' => $category, 'unitId' => $unit,
            'warehouseId' => $warehouse, 'unitCost' => 0, 'minimum' => 0,
        ]);
        $this->postJson('/api/sia/conversion', [
            'values' => ['itemId' => $item, 'fromUnitId' => $pack, 'toUnitId' => $unit, 'factor' => 2],
        ])->assertCreated();
        $product = $this->postJson('/api/sia/produk', [
            'values' => ['code' => 'PRD-01', 'name' => 'Barang jadi', 'price' => 15000, 'itemId' => $finished],
            'lines' => [['itemId' => $item, 'unitId' => $pack, 'quantity' => 1]],
        ])->assertCreated()->json('data.id');
        $this->postJson('/api/sia/production', [
            'values' => ['date' => $date, 'productId' => $product, 'warehouseId' => $warehouse, 'quantity' => 1],
        ])->assertCreated();
        $this->getJson('/api/sia/produk/'.$product)->assertOk()->assertJsonPath('data.values.parts', 1);
        $this->getJson('/api/sia/inventory-item/'.$item)->assertOk()->assertJsonPath('data.values.quantity', 2);
        $this->getJson('/api/sia/inventory-item/'.$finished)->assertOk()->assertJsonPath('data.values.quantity', 1);
        $conversion = $this->onlyRecord('conversion');
        $this->putJson('/api/sia/conversion/'.$conversion['id'], [
            'values' => ['itemId' => $finished, 'fromUnitId' => $pack, 'toUnitId' => $unit, 'factor' => 2],
        ])->assertUnprocessable();
    }

    public function test_master_asset_page_posts_acquisition_and_updates_the_cash_balance(): void
    {
        $this->signInAsAdmin();
        $cash = $this->createMaster('rekening', ['code' => 'KAS-01', 'name' => 'Kas utama', 'type' => 'Kas', 'accountId' => 'kas']);
        $date = $this->transactionDate();
        $this->postJson('/api/sia/saldo-awal', [
            'values' => ['date' => $date, 'description' => 'Kas awal'],
            'lines' => [['accountId' => 'kas', 'debit' => 20000, 'credit' => 0], ['accountId' => 'modal', 'debit' => 0, 'credit' => 20000]],
        ])->assertCreated();
        $this->postJson('/api/sia/master-aset', [
            'values' => ['name' => 'Rak', 'date' => $date, 'cost' => 5000, 'usefulMonths' => 36, 'bankId' => $cash],
        ])->assertCreated();
        $asset = $this->onlyRecord('master-aset');
        $this->getJson('/api/sia/daftar-aset/'.$asset['id'])->assertOk()->assertJsonPath('data.values.bookValue', 5000);
        $this->getJson('/api/sia/rekening/'.$cash)->assertOk()->assertJsonPath('data.values.balance', 15000);
        $this->assertPosting('penambahan-aset', ['aset-tetap' => [5000, 0], 'kas' => [0, 5000]]);
    }

    public function test_sale_draft_can_be_edited_and_issued_once(): void
    {
        $this->signInAsAdmin();
        $form = $this->quotationForm();
        $this->postJson('/api/sia/quotation/document-preview', $form)->assertOk()
            ->assertJsonPath('data.draft', true)->assertJsonPath('data.lines.0.quantity', 2);
        $this->getJson('/api/sia/quotation/drafts')->assertOk()->assertJsonCount(0, 'data');
        $this->postJson('/api/sia/quotation/drafts', $form)->assertCreated();
        $draft = $this->getJson('/api/sia/quotation/drafts')->assertOk()->assertJsonCount(1, 'data')->json('data.0.id');
        $this->getJson('/api/sia/quotation/drafts/'.$draft)->assertOk()->assertJsonPath('data.id', $draft);

        $form['lines'][0]['quantity'] = 3;
        $this->putJson('/api/sia/quotation/drafts/'.$draft, $form)->assertOk();
        $this->getJson('/api/sia/quotation/drafts/'.$draft.'/document')->assertOk()
            ->assertJsonPath('data.draft', true)->assertJsonPath('data.lines.0.quantity', 3);
        $this->getJson('/api/sia/quotation')->assertOk()->assertJsonCount(0, 'data');
        $this->postJson('/api/sia/quotation/drafts/'.$draft.'/issue', [])->assertSuccessful();
        $this->getJson('/api/sia/quotation/drafts/'.$draft)->assertNotFound();
        $this->postJson('/api/sia/quotation/drafts/'.$draft.'/issue', [])->assertNotFound();
        $this->assertSame(33000, $this->onlyRecord('quotation')['values']['amount']);
    }

    public function test_backup_restore_requires_a_valid_signature(): void
    {
        $this->signInAsAdmin();
        $form = $this->quotationForm();
        $backup = $this->getJson('/api/sia/cadangkan-data')->assertOk()
            ->assertJsonStructure(['data' => ['payload', 'signature', 'revision']])->json('data');
        $tampered = [...$backup, 'payload' => str_replace('Toko Pagi', 'Toko Lain', $backup['payload'])];
        $this->putJson('/api/sia/cadangkan-data', $tampered)->assertUnprocessable();

        $this->postJson('/api/sia/quotation', $form)->assertCreated();
        $this->onlyRecord('quotation');
        $current = $this->getJson('/api/sia/cadangkan-data')->assertOk()->json('data.revision');
        $this->putJson('/api/sia/cadangkan-data', [...$backup, 'revision' => $current])->assertSuccessful();
        $this->getJson('/api/sia/quotation')->assertOk()->assertJsonCount(0, 'data');
    }

    public function test_a_stale_revision_cannot_overwrite_an_accounting_setting(): void
    {
        $this->signInAsAdmin();
        $page = '/api/sia/pengaturan-pajak';
        $values = ['code' => 'PAJAK', 'name' => 'Pajak penjualan', 'rate' => 10, 'status' => 'Aktif'];
        $created = $this->postJson($page, ['values' => $values])->assertCreated();
        $revision = $created->json('meta.revision');
        $this->assertIsInt($revision);
        $taxId = $this->onlyRecord('pengaturan-pajak')['id'];
        $this->postJson($page.'/form', ['formOperation' => 'edit', 'id' => $taxId])->assertOk()
            ->assertJsonPath('data.values.rate', 10);

        $this->putJson($page.'/'.$taxId, ['revision' => $revision, 'values' => [...$values, 'rate' => 11]])
            ->assertOk();
        $this->putJson($page.'/'.$taxId, ['revision' => $revision, 'values' => [...$values, 'rate' => 12]])
            ->assertConflict();
        $this->getJson($page.'/'.$taxId)->assertOk()->assertJsonPath('data.values.rate', 11);
    }

    public function test_whole_snapshot_limit_rejects_a_write_before_changing_revision(): void
    {
        $store = app(SiaStateStore::class);
        $before = $store->read();
        try {
            $store->mutate($before['revision'], function (array $state): array {
                $state['activity'][] = [
                    'id' => 'oversize-test',
                    'date' => $this->transactionDate(),
                    'description' => str_repeat('a', SiaStateStore::MAX_BACKUP_BYTES),
                ];

                return ['status' => 200, 'body' => [], 'state' => $state];
            });
            $this->fail('The oversized state should be rejected.');
        } catch (HttpExceptionInterface $failure) {
            $this->assertSame(413, $failure->getStatusCode());
        }
        $this->assertSame($before, $store->read());
    }

    public function test_closing_a_period_blocks_further_adjustment_journals(): void
    {
        $this->signInAsAdmin();
        $period = $this->onlyRecord('periode-akuntansi');
        $journal = [
            'values' => ['date' => $this->transactionDate(), 'description' => 'Koreksi saldo kas'],
            'lines' => [
                ['accountId' => 'kas', 'debit' => 1500],
                ['accountId' => 'modal', 'credit' => 1500],
            ],
        ];
        $this->postJson('/api/sia/jurnal-penyesuaian', $journal)->assertCreated();
        $this->postJson('/api/sia/tutup-buku', ['values' => ['periodId' => $period['id']]])->assertCreated();
        $closed = $this->onlyRecord('tutup-buku');
        $this->assertSame($period['id'], $closed['values']['periodId']);
        $this->assertSame(1, $closed['values']['entryCount']);
        $this->getJson('/api/sia/periode-akuntansi/'.$period['id'])->assertOk()
            ->assertJsonPath('data.values.status', 'Ditutup');

        $this->postJson('/api/sia/jurnal-penyesuaian', $journal)->assertUnprocessable();
        $this->assertPosting('jurnal-penyesuaian', ['kas' => [1500, 0], 'modal' => [0, 1500]]);
    }

    private function signInAsAdmin(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'admin']));
    }

    private function transactionDate(): string
    {
        return now(config('sia.timezone'))->format('Y').'-06-15';
    }

    private function createMaster(string $resource, array $values): string
    {
        return $this->postJson('/api/master-data/'.$resource, ['values' => $values])->assertCreated()->json('data.id');
    }

    private function quotationForm(): array
    {
        $customer = $this->createMaster('pelanggan', ['code' => 'C-001', 'name' => 'Toko Pagi']);
        $product = $this->createMaster('produk', ['code' => 'JASA-01', 'name' => 'Jasa', 'price' => 10000]);
        $this->postJson('/api/sia/pengaturan-pajak', [
            'values' => ['code' => 'PAJAK', 'name' => 'Pajak penjualan', 'rate' => 10, 'status' => 'Aktif'],
        ])->assertCreated();
        $tax = $this->onlyRecord('pengaturan-pajak')['id'];

        return [
            'values' => ['date' => $this->transactionDate(), 'customerId' => $customer, 'taxId' => $tax],
            'lines' => [['productId' => $product, 'quantity' => 2, 'unitPrice' => 10000]],
        ];
    }

    private function onlyRecord(string $page): array
    {
        return $this->getJson('/api/sia/'.$page)->assertOk()->assertJsonCount(1, 'data')->json('data.0');
    }

    private function assertPosting(string $source, array $expected): void
    {
        $query = http_build_query(['filters' => ['source' => $source]]);
        $journal = $this->getJson('/api/sia/jurnal-transaksi?'.$query)
            ->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.values.source', $source)->json('data.0');
        $this->assertCount(count($expected), $journal['lines']);
        $postings = [];
        foreach ($journal['lines'] as $line) {
            $postings[$line['accountId']] = [$line['debit'], $line['credit']];
        }
        $this->assertEquals($expected, $postings);
        $this->assertSame($journal['values']['debit'], $journal['values']['credit']);
    }
}
