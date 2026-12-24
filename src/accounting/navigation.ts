export interface NavigationItem {
  key: string
  label: string
  path: string
}

export interface NavigationGroup {
  key: string
  label: string
  items: NavigationItem[]
}

function group(key: string, label: string, items: [string, string][]): NavigationGroup {
  return {
    key,
    label,
    items: items.map(([itemKey, itemLabel]) => ({
      key: itemKey,
      label: itemLabel,
      path: `/${key}/${itemKey}`,
    })),
  }
}

export const groups: NavigationGroup[] = [
  { key: 'dashboard', label: 'Dashboard', items: [{ key: 'dashboard', label: 'Dashboard', path: '/' }] },
  group('data-master', 'Data Master', [
    ['profil-usaha', 'Profil Usaha'],
    ['daftar-akun', 'Daftar Akun'],
    ['pelanggan', 'Pelanggan'],
    ['pemasok', 'Pemasok'],
    ['rekening', 'Rekening Kas dan Bank'],
    ['produk', 'Produk'],
    ['kategori-inventory', 'Kategori Inventory'],
    ['satuan-barang', 'Satuan Barang'],
    ['gudang', 'Gudang'],
    ['master-aset', 'Aset Tetap'],
  ]),
  group('penjualan', 'Penjualan', [
    ['quotation', 'Quotation'],
    ['sales-order', 'Sales Order'],
    ['sales-invoice', 'Sales Invoice'],
    ['sales-payment', 'Sales Payment'],
    ['sales-return', 'Sales Return'],
  ]),
  group('pembelian', 'Pembelian', [
    ['pembelian-tunai', 'Pembelian Tunai'],
    ['pembelian-kredit', 'Pembelian Kredit'],
    ['pembayaran-pemasok', 'Pembayaran Pemasok'],
    ['riwayat-pembelian', 'Riwayat Pembelian'],
  ]),
  group('inventory', 'Inventory', [
    ['inventory-item', 'Inventory Item'],
    ['conversion', 'Conversion'],
    ['purchase-order', 'Purchase Order'],
    ['good-receive', 'Good Receive'],
    ['stock-card', 'Stock Card'],
    ['stock-opname', 'Stock Opname'],
    ['production', 'Production'],
  ]),
  group('akuntansi', 'Akuntansi', [
    ['jurnal-umum', 'Jurnal Umum'],
    ['jurnal-transaksi', 'Jurnal Transaksi'],
    ['penerimaan-kas', 'Penerimaan Kas'],
    ['pengeluaran-kas', 'Pengeluaran Kas'],
    ['transfer-rekening', 'Transfer Rekening'],
    ['rekonsiliasi-bank', 'Rekonsiliasi Bank'],
    ['buku-besar', 'Buku Besar'],
    ['neraca-saldo', 'Neraca Saldo'],
    ['jurnal-penyesuaian', 'Jurnal Penyesuaian'],
    ['tutup-buku', 'Tutup Buku'],
  ]),
  group('aset-tetap', 'Aset Tetap', [
    ['daftar-aset', 'Daftar Aset'],
    ['penambahan-aset', 'Penambahan Aset'],
    ['penyusutan', 'Penyusutan'],
    ['pelepasan-aset', 'Pelepasan Aset'],
    ['riwayat-aset', 'Riwayat Aset'],
  ]),
  group('laporan', 'Laporan', [
    ['posisi-keuangan', 'Posisi Keuangan'],
    ['laba-rugi', 'Laba Rugi'],
    ['catatan-laporan', 'Catatan atas Laporan Keuangan'],
    ['laporan-penjualan', 'Laporan Penjualan'],
    ['laporan-pembelian', 'Laporan Pembelian'],
    ['laporan-piutang', 'Laporan Piutang'],
    ['laporan-utang', 'Laporan Utang'],
    ['laporan-persediaan', 'Laporan Persediaan'],
    ['laporan-kartu-stok', 'Laporan Kartu Stok'],
    ['laporan-stock-opname', 'Laporan Stock Opname'],
    ['laporan-produksi', 'Laporan Produksi'],
    ['laporan-kas-bank', 'Laporan Kas dan Bank'],
    ['cetak-ekspor', 'Cetak / Ekspor'],
  ]),
  group('pengaturan', 'Pengaturan', [
    ['periode-akuntansi', 'Periode Akuntansi'],
    ['saldo-awal', 'Saldo Awal'],
    ['pengaturan-pajak', 'Pengaturan Pajak'],
    ['template-dokumen', 'Template Dokumen'],
    ['metode-pembayaran', 'Metode Pembayaran'],
    ['pengguna', 'Pengguna dan Hak Akses'],
    ['cadangkan-data', 'Cadangkan dan Pulihkan Data'],
    ['riwayat-aktivitas', 'Riwayat Aktivitas'],
  ]),
]
