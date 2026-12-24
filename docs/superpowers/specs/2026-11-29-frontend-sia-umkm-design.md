# Rancangan front-end sistem informasi akuntansi UMKM

Gunakan proyek Vue dan Vite yang ada sebagai aplikasi akuntansi berbahasa Indonesia. Dashboard menjadi halaman utama. Menu samping memuat kesembilan kelompok yang diminta, dengan rute untuk setiap submenu. Data contoh dapat diubah dan disimulasikan di browser untuk mencoba alur kerja sebelum integrasi Laravel.

## Pendekatan

- Halaman dan formulir dengan data contoh saja. Cocok untuk memeriksa struktur menu, tetapi perubahan antarhalaman belum dapat dicoba.
- Halaman lengkap dengan simulasi lokal. Pengguna memilih pendekatan ini agar bisa membuat dokumen, melanjutkan alur transaksi, dan melihat perubahan saldo serta stok.

Vue Router menangani tautan langsung dan navigasi kembali. Gunakan komponen Vue dan gaya Bootstrap yang sudah tersedia. Buat tata letak akuntansi dengan menu yang berfungsi pada desktop dan ponsel. Gunakan komponen bersama untuk tabel, formulir, filter, dan laporan, dengan isi serta tindakan yang sesuai dengan masing-masing halaman.

## Halaman dan alur simulasi

- **Dashboard** menampilkan kas dan bank, penjualan dan pembelian, piutang dan utang, stok, peringatan stok minimum, serta laba rugi. Angka demo berasal dari data yang juga digunakan pada halaman sumber.
- **Data Master** mencakup profil usaha, daftar akun, pelanggan, pemasok, rekening kas dan bank, produk, kategori, satuan, gudang, dan aset tetap. Produk menyimpan harga jual dan komposisi beberapa item beserta kuantitas dan satuannya.
- **Penjualan** mencakup Quotation, Sales Order, Sales Invoice, Sales Payment, dan Sales Return. Penawaran yang diterima bisa dikonversi menjadi pesanan. Pesanan bisa ditagih beberapa kali hingga semua kuantitasnya ditagih. Invoice menunjukkan nilai pembayaran dan sisa tagihan. Pembayaran dapat penuh atau sebagian. Retur mengacu pada invoice dan baris barang, memperbarui stok, dan mengurangi nilai tagihan. Nilai retur atas bagian yang sudah dibayar dicatat sebagai kredit pelanggan dalam demo.
- **Pembelian** mencakup pembelian tunai, pembelian kredit, pembayaran pemasok, dan riwayat. Pembelian kredit mencatat utang. Pembayaran pemasok mengurangi utang, dan pembelian yang terkait penerimaan barang tidak mencatat penerimaan stok dua kali.
- **Inventory** mencakup Inventory Item, Conversion, Purchase Order, Good Receive, Stock Card, Stock Opname, dan Production. Penerimaan dapat dilakukan bertahap dan dicatat terhadap PO. Kartu stok menampilkan mutasi dan saldo dengan filter periode, item, dan gudang. Opname membukukan selisih stok fisik. Produksi menggunakan komposisi untuk menghitung dan mengurangi kebutuhan bahan serta menambahkan produk jadi. Konversi antar satuan memakai faktor yang ditentukan pengguna.
- **Akuntansi** mencakup jurnal umum, jurnal transaksi, penerimaan dan pengeluaran kas, transfer rekening, rekonsiliasi bank, buku besar, neraca saldo, jurnal penyesuaian, dan tutup buku. Simulasi memakai jurnal debit dan kredit yang seimbang. Transfer mengubah kedua rekening. Periode yang ditutup mencegah pembukuan transaksi baru pada periode tersebut.
- **Aset Tetap** mencakup daftar, penambahan, penyusutan, pelepasan, dan riwayat. Untuk demo, pakai penyusutan garis lurus dan catat aktivitas aset selama simulasi.
- **Laporan** mencakup posisi keuangan, laba rugi, catatan atas laporan keuangan, penjualan, pembelian, piutang, utang, persediaan, kartu stok, opname, produksi, kas dan bank, serta cetak atau ekspor. Gunakan data simulasi dan filter periode yang sesuai. Cetak memakai dialog browser, dan ekspor tabular memakai CSV.
- **Pengaturan** mencakup periode akuntansi, saldo awal, pajak, pengguna dan hak akses, cadangan dan pemulihan data, serta riwayat aktivitas. Pajak dan hak akses adalah konfigurasi demo. Pengguna dapat mencadangkan data demo ke JSON dan memulihkannya setelah validasi serta konfirmasi.

## Data dan batas simulasi

Simpan data demo dengan skema berversi di browser. Gunakan referensi dokumen, akun, item, dan gudang yang stabil agar perubahan muncul di halaman terkait dan bertahan setelah muat ulang. Tampilkan penanda data demo di aplikasi. Back-end Laravel dan rute API tetap tersedia untuk integrasi berikutnya. Autentikasi, otorisasi server, penggunaan multiuser, pelaporan resmi, serta penyimpanan transaksi usaha yang sebenarnya berada di luar tahap front-end ini.

Detail warna, tata letak formulir, penomoran dokumen demo, dan data contoh ditentukan saat implementasi. Gunakan IDR dan format Indonesia. Aturan demo yang mudah diverifikasi mencakup larangan menagih melebihi pesanan, membayar melebihi tagihan, meretur melebihi barang yang ditagih, dan menggunakan bahan melebihi stok yang tersedia.

## Verifikasi

Periksa setiap menu mengarah ke halaman yang benar dan bisa dibuka langsung. Uji penagihan dua kali dari satu order, pembayaran sebagian, retur, penerimaan bertahap, opname, dan produksi. Pastikan perubahan tercermin pada dashboard atau laporan yang relevan dan bertahan setelah muat ulang. Jalankan pemeriksaan Vue dan build Vite, lalu periksa tata letak desktop dan ponsel.
