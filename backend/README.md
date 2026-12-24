<p align="center"><a href="https://laravel.com" target="_blank"><img src="https://raw.githubusercontent.com/laravel/art/master/logo-lockup/5%20SVG/2%20CMYK/1%20Full%20Color/laravel-logolockup-cmyk-red.svg" width="400" alt="Laravel Logo"></a></p>

<p align="center">
<a href="https://github.com/laravel/framework/actions"><img src="https://github.com/laravel/framework/workflows/tests/badge.svg" alt="Build Status"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://img.shields.io/packagist/dt/laravel/framework" alt="Total Downloads"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://img.shields.io/packagist/v/laravel/framework" alt="Latest Stable Version"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://img.shields.io/packagist/l/laravel/framework" alt="License"></a>
</p>

## API Data Master SIA UMKM

API Data Master memakai sesi Laravel yang sama dengan login SIA. Kirim header `Accept: application/json` dan pertahankan cookie sesi. Untuk `POST` dan `PUT`, ambil token terbaru dari `GET /api/auth/csrf` dan kirim sebagai `X-CSRF-TOKEN`.

| Metode | Endpoint | Kegunaan |
| --- | --- | --- |
| `GET` | `/api/master-data/{resource}` | Mengambil daftar |
| `GET` | `/api/master-data/{resource}/{id}` | Membuka detail |
| `POST` | `/api/master-data/{resource}` | Menambah data |
| `PUT` | `/api/master-data/{resource}/{id}` | Menyimpan perubahan |

Resource yang tersedia meliputi `profil-usaha`, `daftar-akun`, `pelanggan`, `pemasok`, `rekening`, `produk`, `kategori-inventory`, `satuan-barang`, `gudang`, dan `master-aset`. Gunakan `PUT /api/master-data/profil-usaha/business` untuk memperbarui profil usaha. Resource pendukung `inventory-item` menyediakan item persediaan yang dirujuk produk.

Contoh body untuk `POST /api/master-data/pelanggan`.

```json
{
  "values": {
    "code": "PLG-001",
    "name": "Pelanggan Baru",
    "email": "pelanggan@example.com"
  }
}
```

Setiap record berisi `id`, `values`, dan `lines`. Untuk produk dengan persediaan, `lines` berisi komposisi dengan `itemId`, `unitId`, dan `quantity`. Produk jasa dapat menyimpan `itemId` kosong. Daftar dikembalikan melalui `data`. Jika `meta.next_cursor` tersedia, kirim nilainya sebagai query `cursor` untuk membuka halaman berikutnya.

Anggota memerlukan izin **Lihat** atau **Ubah** pada halaman terkait untuk membaca dan izin **Ubah** untuk menyimpan. Akun demo memiliki izin **Lihat** di sepuluh halaman Data Master. API menyimpan record di database Laravel. Halaman simulasi Vue masih menggunakan penyimpanan browser.

## API operasional SIA UMKM

Mulai dengan `GET /api/sia/menu` untuk memperoleh halaman yang dapat dibuka oleh akun yang sedang masuk. API menggunakan cookie sesi yang sama dengan API Data Master. Ambil token CSRF setelah login sebelum mengirim `POST` atau `PUT`.

| Metode dan endpoint | Kegunaan |
| --- | --- |
| `GET /api/sia/{halaman}` | Daftar, ringkasan dashboard, atau laporan berdasarkan kode halaman dari menu |
| `GET /api/sia/{halaman}/{id}` | Detail record |
| `POST /api/sia/{halaman}/form` | Definisi formulir, pilihan, nilai awal, dan pratinjau yang tersedia |
| `POST /api/sia/{halaman}` | Menyimpan record baru atau membukukan transaksi |
| `PUT /api/sia/{halaman}/{id}` | Mengubah record yang mendukung pengeditan |
| `POST /api/sia/{halaman}/{id}/actions/{action}` | Menjalankan tindakan pada record |
| `GET /api/sia/{laporan}/export` | Unduh CSV dengan filter laporan |
| `GET /api/sia/{halaman}/{id}/document` | Data cetak Quotation atau Sales Invoice. Tambahkan `?email=1` untuk draf email dengan izin Ubah |
| `POST /api/sia/{halaman}/document-preview` | Pratinjau Quotation atau Sales Invoice dari data formulir |
| `GET /api/sia/{halaman}/drafts` | Daftar draft Quotation atau Sales Invoice |
| `POST /api/sia/{halaman}/drafts` | Membuat draft |
| `GET` atau `PUT /api/sia/{halaman}/drafts/{id}` | Melanjutkan atau menyimpan draft yang sudah ada |
| `GET /api/sia/{halaman}/drafts/{id}/document` | Data cetak draft yang tersimpan |
| `POST /api/sia/{halaman}/drafts/{id}/issue` | Menerbitkan draft yang tersimpan |
| `GET` atau `PUT /api/sia/cadangkan-data` | Mengambil atau memulihkan cadangan bertanda tangan, khusus administrator |

Contoh daftar invoice dalam periode tertentu. Nilai `page` dan `per_page` berlaku untuk daftar pada `/api/sia`. Endpoint `/api/master-data` menggunakan cursor.

```text
GET /api/sia/sales-invoice?filters[dateFrom]=2026-12-01&filters[dateTo]=2026-12-31&per_page=25
```

Gunakan `values` dan `lines` untuk mengirim data transaksi. Ambil nama tindakan yang tersedia dari daftar atau detail, misalnya `terima-penawaran`, `buat-pesanan`, dan `buat-invoice`. Untuk membaca formulir, kirim `formOperation` dengan nilai `create`, `edit`, atau `action`. Mode `edit` menggunakan `id`, dan mode `action` menggunakan `id` serta `action`. Operasi simpan memerlukan izin Ubah pada halaman sumber dan halaman tujuan yang ditentukan oleh tindakan. Anda dapat menyertakan `revision` dari `meta.revision` pada perubahan transaksi untuk mendeteksi data yang sudah berubah. Konflik revisi menghasilkan HTTP 409.

Halaman katalog `/api/sia/…` membaca record dari `/api/master-data/…` dan menampilkan ringkasan seperti saldo rekening dan stok saat ini. `/api/sia/master-aset` serta `/api/sia/daftar-aset` menampilkan aset yang dibukukan melalui proses perolehan. Katalog identitas aset tersedia melalui `/api/master-data/master-aset`. Akun dan hak akses memakai `/api/accounts` serta `/api/sia/pengguna`.

Data transaksi server dimulai dengan periode tahun berjalan dan tersimpan di database Laravel. Simulasi Vue membaca data browser. Cadangan API mencakup katalog dan transaksi server. Untuk memulihkannya, kirim `payload` dan `signature` dari cadangan server, beserta `revision` terkini. Ukuran data katalog dan transaksi dibatasi 16 MiB agar cadangan dapat dibuat. Untuk cadangan berukuran besar, sesuaikan `post_max_size` PHP dan batas unggahan proxy dengan ukuran seluruh badan JSON, termasuk string dan tanda tangan cadangan.

### Build dan pengujian API

Jalankan perintah berikut dari direktori proyek setelah memasang dependensi Node dan Composer.

```bash
npm run build:sia-api
cd backend
php artisan migrate
php artisan test
```

Build menghasilkan `backend/storage/app/private/sia-engine.cjs` yang memuat aturan akuntansi SIA. Sertakan file ini saat menjalankan Laravel di lingkungan lain. Runtime membutuhkan Node.js 20 dan akses menjalankan proses Node dari PHP. Gunakan `SIA_NODE_BINARY` bila executable Node berada di jalur khusus.

## About Laravel

Laravel is a web application framework with expressive, elegant syntax. We believe development must be an enjoyable and creative experience to be truly fulfilling. Laravel takes the pain out of development by easing common tasks used in many web projects, such as:

- [Simple, fast routing engine](https://laravel.com/docs/routing).
- [Powerful dependency injection container](https://laravel.com/docs/container).
- Multiple back-ends for [session](https://laravel.com/docs/session) and [cache](https://laravel.com/docs/cache) storage.
- Expressive, intuitive [database ORM](https://laravel.com/docs/eloquent).
- Database agnostic [schema migrations](https://laravel.com/docs/migrations).
- [Robust background job processing](https://laravel.com/docs/queues).
- [Real-time event broadcasting](https://laravel.com/docs/broadcasting).

Laravel is accessible, powerful, and provides tools required for large, robust applications.

## Learning Laravel

Laravel has the most extensive and thorough [documentation](https://laravel.com/docs) and video tutorial library of all modern web application frameworks, making it a breeze to get started with the framework.

In addition, [Laracasts](https://laracasts.com) contains thousands of video tutorials on a range of topics including Laravel, modern PHP, unit testing, and JavaScript. Boost your skills by digging into our comprehensive video library.

You can also watch bite-sized lessons with real-world projects on [Laravel Learn](https://laravel.com/learn), where you will be guided through building a Laravel application from scratch while learning PHP fundamentals.

## Agentic Development

Laravel's predictable structure and conventions make it ideal for AI coding agents like Claude Code, Cursor, and GitHub Copilot. Install [Laravel Boost](https://laravel.com/docs/ai) to supercharge your AI workflow:

```bash
composer require laravel/boost --dev

php artisan boost:install
```

Boost provides your agent 15+ tools and skills that help agents build Laravel applications while following best practices.

## Contributing

Thank you for considering contributing to the Laravel framework! The contribution guide can be found in the [Laravel documentation](https://laravel.com/docs/contributions).

## Code of Conduct

In order to ensure that the Laravel community is welcoming to all, please review and abide by the [Code of Conduct](https://laravel.com/docs/contributions#code-of-conduct).

## Security Vulnerabilities

If you discover a security vulnerability within Laravel, please send an e-mail to Taylor Otwell via [taylor@laravel.com](mailto:taylor@laravel.com). All security vulnerabilities will be promptly addressed.

## License

The Laravel framework is open-sourced software licensed under the [MIT license](https://opensource.org/licenses/MIT).
