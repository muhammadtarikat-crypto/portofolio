# Portofolio Web Muhammad Tarikat

Portofolio responsif Muhammad Tarikat menggunakan Laravel, MySQL, Tailwind CSS,
dan REST API. Repository memisahkan hasil setiap latihan dalam branch khusus
agar pekerjaan dapat ditinjau dan dinilai satu per satu.

## Daftar Branch Latihan

| Latihan | Branch |
|---|---|
| Latihan 2, Tailwind CSS | [Lat2_Tailwind](https://github.com/muhammadtarikat-crypto/portofolio/tree/Lat2_Tailwind) |
| Latihan 3, Landing Page | [Lat-3_LandingPage](https://github.com/muhammadtarikat-crypto/portofolio/tree/Lat-3_LandingPage) |
| Latihan 4a, Setup Laravel | [Lat-4a_SetupLaravel](https://github.com/muhammadtarikat-crypto/portofolio/tree/Lat-4a_SetupLaravel) |
| Latihan 4b, Database dan Model | [Lat-4b_DatabaseModel](https://github.com/muhammadtarikat-crypto/portofolio/tree/Lat-4b_DatabaseModel) |
| Latihan 5a, REST API GET | [Lat-5a_RESTful_API_GET](https://github.com/muhammadtarikat-crypto/portofolio/tree/Lat-5a_RestAPI_GET) |
| Latihan 5b, REST API POST | [Lat-5b_RestAPI_POST](https://github.com/muhammadtarikat-crypto/portofolio/tree/Lat-5b_RestAPI_POST) |
| Latihan 6, Integrasi Fetch API | [Lat-6_FetchIntegrasi](https://github.com/muhammadtarikat-crypto/portofolio/tree/Lat-6_FetchIntegrasi) |

## Identitas Mahasiswa

| Keterangan | Data |
|---|---|
| Nama | Muhammad Tarikat |
| NPM | 24312205 |
| Kelas | IF 24 Cx |

## Hasil Latihan

### Latihan 3 — Landing Page

Landing page portofolio responsif dengan bagian profil, skills, proyek,
pengalaman, sertifikat, kontak, dan pilihan tema.

![Tampilan desktop Latihan 3](./public/images/lat-3-desktop.jpg)

![Tampilan mobile Latihan 3](./public/images/lat-3-mobile.jpg)

### Latihan 4a — Setup Laravel

Halaman `/welcome` menampilkan identitas mahasiswa, versi Laravel, nama
database, dan status koneksi. Bukti setup:

![Bukti setup Latihan 4a](./public/images/lat-4a-setup.jpg)

### Latihan 4b — Database dan Model

Database menggunakan tabel profil, skills, projects, pengalaman, sertifikat,
serta tabel pivot `project_skill` dan tabel `messages`. Relasi Project–Skill
adalah many-to-many; `ProjectSkillSeeder` mengisi relasi tanpa membuat ulang
data proyek.

![Hasil query relasi project dan skills](./public/images/lat-4b-database-relations.png)

![Struktur tabel messages](./public/images/lat-4b-messages-table.png)

Screenshot `messages` yang tersedia hanya memperlihatkan sebagian kolom.
Verifikasi Tinker dapat dijalankan dengan:

```sh
php artisan tinker --execute 'dump(App\Models\Project::find(1)->skills->first()->name);'
```

### Latihan 5a — REST API GET

Endpoint GET tersedia untuk profil, skills, projects, detail project
berdasarkan slug, experiences, dan certificates:

| Endpoint | Kegunaan |
|---|---|
| `/api/portfolio/profile` | Profil |
| `/api/portfolio/skills` | Daftar skills |
| `/api/portfolio/projects` | Daftar projects |
| `/api/portfolio/projects/{slug}` | Detail project |
| `/api/portfolio/experiences` | Pengalaman dan pendidikan |
| `/api/portfolio/certificates` | Sertifikat |

Koleksi Postman tersedia di
[Lat-5a_Portfolio_API.postman_collection.json](./Lat-5a_Portfolio_API.postman_collection.json).

![Bukti status API Latihan 5a](./public/images/lat-5a-api-status.jpg)

### Latihan 5b — REST API POST dan Validasi

Endpoint kontak menerima JSON melalui `POST /api/portfolio/messages`. Form
request memvalidasi nama (3–100 karakter), email, subjek (3–150 karakter), dan
isi pesan (10–2000 karakter). Email diperiksa formatnya (`email:rfc`), tanpa
permintaan DNS eksternal agar pengujian lokal tidak bergantung pada koneksi
internet.

```json
{
  "sender_name": "Budi Santoso",
  "sender_email": "budi@example.com",
  "subject": "Tawaran kerja",
  "body": "Halo, saya ingin berdiskusi tentang portofolio Anda."
}
```

Request valid disimpan dengan HTTP `201 Created`; input yang tidak valid
menghasilkan JSON HTTP `422 Unprocessable Entity` dengan pesan validasi bahasa
Indonesia. Endpoint dibatasi `5` request per menit per IP (`429` jika
terlampaui), dan teks dibersihkan sebelum disimpan.

Nama field API mengikuti panduan latihan. Agar kompatibel dengan skema
Latihan 4b, `sender_name`, `sender_email`, dan `body` dipetakan ke kolom database
`name`, `email`, dan `message`. Migration Latihan 5b menambahkan `is_read`
dengan nilai awal `false`; atribut ini tidak dapat diisi dari request.

Tes fitur untuk respons `201`, validasi `422`, sanitasi, proteksi `is_read`, dan
rate limiting:

```sh
php artisan test --filter=ContactControllerTest --compact
```

Koleksi Postman Latihan 5b tersedia di
[Lat-5b_Portfolio_API.postman_collection.json](./Lat-5b_Portfolio_API.postman_collection.json).

### Latihan 6 - Integrasi Fetch API

Reading as: portfolio personal untuk mahasiswa dan rekruter, dengan visual
bahasa web teknis yang bersih. Dial: ENERGY 2 / RHYTHM 2 / MOTION 2.

Alasan keputusan utama:

- Warna biru dipilih sebagai satu aksen untuk menandai aksi dan tautan, karena hierarki ini memerlukan satu titik fokus yang konsisten.
- Grid proyek dipilih karena data proyek memang berupa kumpulan item yang setara, sehingga mudah dipindai.
- Skeleton dan spinner dipakai karena memberi konteks proses tanpa menggeser tata letak.
- Pencarian dipasang dengan debounce 400 milidetik agar tidak memicu pencarian pada setiap ketukan.

Halaman utama memuat profil, keahlian, proyek, pengalaman, dan sertifikat
secara dinamis dari endpoint `GET /api/portfolio/*`. JavaScript menampilkan
skeleton saat memuat data, empty state saat data tidak tersedia, dan pesan
galat saat API tidak dapat diakses.

Formulir kontak mengirim data ke `POST /api/portfolio/messages` tanpa memuat
ulang halaman. Validasi 422 ditampilkan tepat di bawah setiap field, tombol
menunjukkan spinner saat request berjalan, dan respons berhasil ditampilkan
sebagai toast. Pencarian proyek menggunakan debounce 400 milidetik.

Widget GitHub mengambil avatar, jumlah repositori publik, dan jumlah pengikut
dari profil GitHub yang terhubung.

![Skeleton loading proyek](./public/images/lat-6-loading-skeleton.png)

![Validasi form HTTP 422](./public/images/lat-6-post-422.png)

![Respons sukses HTTP 201](./public/images/lat-6-post-201.png)

![Tampilan mobile Latihan 6](./public/images/lat-6-mobile-form.png)

Koleksi Postman untuk skenario GET dan POST tersedia di
[Lat-5a_Portfolio_API.postman_collection.json](./Lat-5a_Portfolio_API.postman_collection.json)
dan
[Lat-5b_Portfolio_API.postman_collection.json](./Lat-5b_Portfolio_API.postman_collection.json).

## Menjalankan Aplikasi

Kebutuhan: PHP 8.3+, Composer, Node.js/npm, dan MySQL. Atur kredensial database
lokal pada `.env`, lalu jalankan:

```sh
composer install
npm install
php artisan migrate
php artisan db:seed
npm run build
php artisan serve
```

Untuk database yang sudah berisi data, jalankan `php artisan migrate` agar
kolom `is_read` ditambahkan. Uji endpoint di
`http://127.0.0.1:8000/api/portfolio/messages` dengan Postman menggunakan
`Content-Type: application/json` dan `Accept: application/json`.

Seeder memasukkan data contoh portofolio. Jalankan pada database latihan yang
sesuai; jangan jalankan `php artisan migrate:fresh --seed` pada database yang
menyimpan data penting karena perintah itu menghapus seluruh tabel.

## Pengujian

Jalankan semua tes:

```sh
php artisan test --compact
```

Dokumentasi khusus tiap latihan:

- [Latihan 3](https://github.com/muhammadtarikat-crypto/portofolio/tree/Lat-3_LandingPage)
- [Latihan 4a](https://github.com/muhammadtarikat-crypto/portofolio/tree/Lat-4a_SetupLaravel)
- [Latihan 4b](https://github.com/muhammadtarikat-crypto/portofolio/tree/Lat-4b_DatabaseModel)
- [Latihan 5a](https://github.com/muhammadtarikat-crypto/portofolio/tree/Lat-5a_RestAPI_GET)
- [Latihan 5b](https://github.com/muhammadtarikat-crypto/portofolio/tree/Lat-5b_RestAPI_POST)
- [Latihan 6](https://github.com/muhammadtarikat-crypto/portofolio/tree/Lat-6_FetchIntegrasi)
