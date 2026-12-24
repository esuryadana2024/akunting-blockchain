<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('master_records', function (Blueprint $table): void {
            $table->string('id', 64)->primary();
            $table->string('resource', 32);
            $table->string('normalized_code', 100)->nullable();
            $table->json('values');
            $table->json('lines');
            $table->boolean('system')->default(false);
            $table->timestamps();
            $table->index(['resource', 'id']);
            $table->unique(['resource', 'normalized_code']);
        });

        $accounts = [
            ['kas', '1101', 'Kas', 'Aset'],
            ['bank', '1102', 'Bank', 'Aset'],
            ['piutang', '1103', 'Piutang Usaha', 'Aset'],
            ['persediaan', '1104', 'Persediaan', 'Aset'],
            ['aset-tetap', '1201', 'Aset Tetap', 'Aset'],
            ['akumulasi-penyusutan', '1202', 'Akumulasi Penyusutan', 'Aset'],
            ['utang', '2101', 'Utang Usaha', 'Liabilitas'],
            ['penerimaan-belum-ditagih', '2102', 'Penerimaan Belum Ditagih', 'Liabilitas'],
            ['kredit-pelanggan', '2103', 'Kredit Pelanggan', 'Liabilitas'],
            ['utang-pajak-penjualan', '2104', 'Utang Pajak Penjualan', 'Liabilitas'],
            ['modal', '3101', 'Modal Pemilik', 'Ekuitas'],
            ['penjualan', '4101', 'Penjualan', 'Pendapatan'],
            ['retur-penjualan', '4102', 'Retur Penjualan', 'Pendapatan'],
            ['hpp', '5101', 'Harga Pokok Penjualan', 'Beban'],
            ['beban', '6101', 'Beban Operasional', 'Beban'],
            ['beban-penyusutan', '6102', 'Beban Penyusutan', 'Beban'],
            ['selisih-stok', '6103', 'Selisih Stok', 'Beban'],
            ['laba-rugi-pelepasan', '6104', 'Laba atau Rugi Pelepasan', 'Beban'],
        ];

        $timestamp = now();
        $rows = [];
        foreach ($accounts as [$id, $code, $name, $kind]) {
            $rows[] = [
                'id' => $id,
                'resource' => 'daftar-akun',
                'normalized_code' => $code,
                'values' => json_encode(compact('code', 'name', 'kind'), JSON_THROW_ON_ERROR),
                'lines' => '[]',
                'system' => true,
                'created_at' => $timestamp,
                'updated_at' => $timestamp,
            ];
        }
        $rows[] = [
            'id' => 'business',
            'resource' => 'profil-usaha',
            'normalized_code' => null,
            'values' => json_encode(['name' => '', 'owner' => '', 'email' => '', 'phone' => '', 'address' => '', 'currency' => 'IDR'], JSON_THROW_ON_ERROR),
            'lines' => '[]',
            'system' => true,
            'created_at' => $timestamp,
            'updated_at' => $timestamp,
        ];

        DB::table('master_records')->insert($rows);
    }

    public function down(): void
    {
        Schema::dropIfExists('master_records');
    }
};
