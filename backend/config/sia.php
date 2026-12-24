<?php

return [
    'node_binary' => env('SIA_NODE_BINARY', 'node'),
    'timezone' => env('SIA_TIMEZONE', 'Asia/Makassar'),

    // Keys match the assignable pages in the SIA navigation.
    'pages' => [
        'dashboard',
        'profil-usaha', 'daftar-akun', 'pelanggan', 'pemasok', 'rekening', 'produk', 'kategori-inventory', 'satuan-barang', 'gudang', 'master-aset',
        'quotation', 'sales-order', 'sales-invoice', 'sales-payment', 'sales-return',
        'pembelian-tunai', 'pembelian-kredit', 'pembayaran-pemasok', 'riwayat-pembelian',
        'inventory-item', 'conversion', 'purchase-order', 'good-receive', 'stock-card', 'stock-opname', 'production',
        'jurnal-umum', 'jurnal-transaksi', 'penerimaan-kas', 'pengeluaran-kas', 'transfer-rekening', 'rekonsiliasi-bank',
        'buku-besar', 'neraca-saldo', 'jurnal-penyesuaian', 'tutup-buku',
        'daftar-aset', 'penambahan-aset', 'penyusutan', 'pelepasan-aset', 'riwayat-aset',
        'posisi-keuangan', 'laba-rugi', 'catatan-laporan', 'laporan-penjualan', 'laporan-pembelian', 'laporan-piutang',
        'laporan-utang', 'laporan-persediaan', 'laporan-kartu-stok', 'laporan-stock-opname', 'laporan-produksi', 'laporan-kas-bank',
        'periode-akuntansi', 'saldo-awal', 'pengaturan-pajak', 'template-dokumen', 'metode-pembayaran', 'riwayat-aktivitas',
    ],
];
