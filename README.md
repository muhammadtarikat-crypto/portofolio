# Latihan 6 - Integrasi Fetch API

Implementasi integrasi frontend dan backend pada portofolio Muhammad Tarikat
menggunakan Vanilla JavaScript Fetch API, Laravel REST API, dan Tailwind CSS.

## Identitas Mahasiswa

| Keterangan | Data |
|---|---|
| Nama | Muhammad Tarikat |
| NPM | 24312205 |
| Kelas | IF 24 Cx |
| Branch | `Lat-6_FetchIntegrasi` |

## Tujuan Latihan

Latihan ini menghubungkan halaman portfolio dengan data backend melalui:

- Request asynchronous menggunakan `fetch()`.
- Rendering dinamis untuk profil, keahlian, proyek, pengalaman, dan sertifikat.
- Loading skeleton saat data sedang dimuat.
- Empty state dan error state saat data tidak tersedia atau API gagal.
- Debounced live search pada daftar proyek.
- Pengiriman form kontak melalui `POST /api/portfolio/messages`.
- Penanganan validasi `422`, sukses `201`, dan rate limiting `429`.
- Spinner dan toast sebagai feedback pengguna.
- Widget statistik profil GitHub.

## Endpoint yang Digunakan

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/portfolio/profile` | Data profil |
| GET | `/api/portfolio/skills` | Daftar keahlian |
| GET | `/api/portfolio/projects` | Daftar proyek |
| GET | `/api/portfolio/experiences` | Pendidikan dan pengalaman |
| GET | `/api/portfolio/certificates` | Sertifikat |
| POST | `/api/portfolio/messages` | Kirim pesan kontak |

## Implementasi Utama

Frontend utama berada pada:

- [resources/views/home.blade.php](./resources/views/home.blade.php)
- [resources/js/app.js](./resources/js/app.js)
- [resources/css/app.css](./resources/css/app.css)

JavaScript memuat data saat halaman selesai dibuka, menampilkan skeleton
sebelum respons diterima, menyaring proyek setelah pengguna berhenti mengetik
selama 400 milidetik, dan mengirim form kontak tanpa reload halaman.

## Formulir Kontak

Payload yang dikirim ke API menggunakan format berikut:

```json
{
  "sender_name": "Budi Santoso",
  "sender_email": "budi@example.com",
  "subject": "Tawaran Wawancara Kerja",
  "body": "Saya ingin berdiskusi mengenai proyek dan peluang kolaborasi."
}
```

Form menampilkan:

- Pesan error tepat di bawah field saat menerima HTTP `422`.
- Spinner pada tombol saat request sedang diproses.
- Toast sukses setelah HTTP `201`.
- Pesan khusus saat server mengembalikan HTTP `429`.

## Bukti Pengujian

### Loading Skeleton

![Loading skeleton proyek](./public/images/lat-6-loading-skeleton.png)

### Validasi HTTP 422

![Validasi form HTTP 422](./public/images/lat-6-post-422.png)

### Respons HTTP 201

![Respons sukses HTTP 201](./public/images/lat-6-post-201.png)

### Tampilan Mobile

![Tampilan mobile Latihan 6](./public/images/lat-6-mobile-form.png)

## Koleksi Postman

Collection Latihan 5a dan 5b digunakan sebagai referensi pengujian endpoint
yang diintegrasikan pada Latihan 6:

- [Lat-5a Portfolio API](./Lat-5a_Portfolio_API.postman_collection.json)
- [Lat-5b Portfolio API](./Lat-5b_Portfolio_API.postman_collection.json)

## Menjalankan Aplikasi

Pastikan PHP, Composer, Node.js, npm, dan MySQL tersedia. Jalankan:

```sh
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
php artisan db:seed
npm install
npm run build
php artisan serve
```

Buka `http://127.0.0.1:8000`.

Gunakan `php artisan migrate:fresh --seed` hanya pada database latihan yang
dapat dikosongkan karena perintah tersebut menghapus seluruh tabel.

## Pengujian

```sh
php artisan test --compact
npm run build
```
