<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sia_accounting_states', function (Blueprint $table): void {
            $table->unsignedTinyInteger('id')->primary();
            $table->json('snapshot');
            $table->unsignedBigInteger('revision');
        });

        $year = now(config('sia.timezone'))->format('Y');
        $snapshot = [
            'version' => 1,
            'records' => [
                'periode-akuntansi' => [[
                    'id' => 'period-1',
                    'values' => [
                        'name' => $year,
                        'startDate' => "{$year}-01-01",
                        'endDate' => "{$year}-12-31",
                        'status' => 'Terbuka',
                    ],
                ]],
            ],
            'journal' => [],
            'movements' => [],
            'activity' => [],
        ];

        DB::table('sia_accounting_states')->insert([
            'id' => 1,
            'snapshot' => json_encode($snapshot, JSON_THROW_ON_ERROR),
            'revision' => 0,
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('sia_accounting_states');
    }
};
