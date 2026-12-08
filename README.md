# Latihan 7 - Admin CRUD dan Laravel Sanctum

Implementasi panel administrasi portofolio menggunakan autentikasi
Laravel Sanctum, Bearer token, dan operasi CRUD proyek serta keahlian.

## Identitas Mahasiswa

| Keterangan | Data |
|---|---|
| Nama | Muhammad Tarikat |
| NPM | 24312205 |
| Kelas | IF 24 Cx |
| Branch | `Lat-7_AdminCRUD` |

## Akun Demo Pengujian Admin

| Data | Nilai |
|---|---|
| URL Login | `http://127.0.0.1:8000/admin/login` |
| Email | `muhammad.tarikat@gmail.com` |
| Kata Sandi | `123456` |

## Fitur Implementasi

- Login admin dan penerbitan token Sanctum.
- Logout dan pencabutan token aktif.
- Middleware `auth:sanctum` pada rute administratif.
- CRUD proyek melalui dashboard.
- CRUD keahlian melalui dashboard.
- Konfirmasi dialog sebelum penghapusan.
- Redirect dashboard ke login saat token tidak tersedia atau kedaluwarsa.
- Penyimpanan `admin_token` dan `admin_name` pada `localStorage`.
- Responsif untuk desktop dan mobile.

## Endpoint Utama

| Method | Endpoint | Proteksi | Fungsi |
|---|---|---|---|
| POST | `/api/login` | Publik | Login admin |
| POST | `/api/logout` | Sanctum | Cabut token aktif |
| GET | `/api/me` | Sanctum | Ambil profil login |
| GET | `/api/admin/projects` | Sanctum | Daftar proyek |
| POST | `/api/admin/projects` | Sanctum | Tambah proyek |
| GET | `/api/admin/projects/{id}` | Sanctum | Detail proyek |
| PUT/PATCH | `/api/admin/projects/{id}` | Sanctum | Ubah proyek |
| DELETE | `/api/admin/projects/{id}` | Sanctum | Hapus proyek |
| GET | `/api/admin/skills` | Sanctum | Daftar keahlian |
| POST | `/api/admin/skills` | Sanctum | Tambah keahlian |
| PUT/PATCH | `/api/admin/skills/{id}` | Sanctum | Ubah keahlian |
| DELETE | `/api/admin/skills/{id}` | Sanctum | Hapus keahlian |

## Implementasi Utama

- Model autentikasi: [app/Models/User.php](./app/Models/User.php)
- Controller login dan logout: [app/Http/Controllers/Api/AuthController.php](./app/Http/Controllers/Api/AuthController.php)
- Controller CRUD proyek: [app/Http/Controllers/Api/AdminProjectController.php](./app/Http/Controllers/Api/AdminProjectController.php)
- Controller CRUD keahlian: [app/Http/Controllers/Api/AdminSkillController.php](./app/Http/Controllers/Api/AdminSkillController.php)
- Halaman login: [resources/views/admin/login.blade.php](./resources/views/admin/login.blade.php)
- Dashboard: [resources/views/admin/dashboard.blade.php](./resources/views/admin/dashboard.blade.php)
- Logika dashboard: [public/js/admin.js](./public/js/admin.js)

## Bukti Pengujian

### Login Admin

![Login Admin](./public/images/lat-7-login.png)

### Dashboard dan Token Sesi

![Dashboard Admin](./public/images/lat-7-dashboard.png)

Kunci `admin_token` dan `admin_name` disimpan pada Local Storage setelah login
berhasil. Token yang dicabut oleh logout tidak lagi dapat mengakses `/api/me`.

![Sesi lokal admin](./public/images/lat-7-local-storage.png)

### Konfirmasi Hapus

![Konfirmasi hapus proyek](./public/images/lat-7-delete-confirm.png)

### Hasil Penghapusan

![Notifikasi proyek berhasil dihapus](./public/images/lat-7-delete-success.png)

### Tampilan Mobile

![Dashboard Admin mobile](./public/images/lat-7-mobile-dashboard.png)

## Koleksi Postman

Import [Lat-7_AdminCRUD.postman_collection.json](./Lat-7_AdminCRUD.postman_collection.json).
Set variabel `baseUrl` ke `http://127.0.0.1:8000`, jalankan Login Admin,
kemudian salin nilai token dari respons ke variabel `token`.

## Menjalankan Aplikasi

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

Buka `http://127.0.0.1:8000/admin/login`.

## Pengujian

```sh
php artisan test --compact
npm run build
php artisan route:list --path=api
```
