<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Dashboard Admin - Kelola Portofolio</title>
    @vite(['resources/css/app.css'])
</head>
<body class="min-h-screen bg-slate-100 text-slate-900 antialiased">
    <header class="sticky top-0 z-20 border-b border-slate-200 bg-white">
        <div class="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
            <div class="flex items-center gap-3">
                <span class="grid h-9 w-9 place-items-center rounded-lg bg-blue-600 font-bold text-white" aria-hidden="true">A</span>
                <span class="hidden font-bold sm:inline">Panel Portofolio</span>
                <span class="hidden rounded-full bg-blue-100 px-2 py-1 text-xs font-semibold text-blue-700 sm:inline">Admin</span>
            </div>
            <div class="flex items-center gap-3">
                <span id="admin-greeting" class="hidden text-sm text-slate-600 sm:inline">Halo, Admin</span>
                <button id="btn-logout" type="button" class="min-h-11 rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50">
                    Keluar
                </button>
            </div>
        </div>
    </header>

    <main class="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div id="dashboard-alert" class="mb-6 hidden rounded-xl border p-4 text-sm font-medium" role="status" aria-live="polite"></div>

        <section aria-labelledby="project-heading">
            <div class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <p class="text-xs font-bold uppercase tracking-wider text-blue-700">Kelola konten</p>
                    <h1 id="project-heading" class="mt-1 text-2xl font-bold">Koleksi Proyek</h1>
                </div>
                <button id="btn-open-project-modal" type="button" class="min-h-11 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700">
                    Tambah Proyek
                </button>
            </div>

            <div class="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <div class="overflow-x-auto">
                    <table class="w-full min-w-[680px] text-left text-sm">
                        <thead class="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
                            <tr>
                                <th class="px-4 py-3">Judul Proyek</th>
                                <th class="px-4 py-3">Kategori</th>
                                <th class="px-4 py-3">Teknologi</th>
                                <th class="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody id="projects-table-body" class="divide-y divide-slate-100">
                            <tr><td colspan="4" class="px-4 py-8 text-center text-slate-500">Memuat data proyek...</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </section>

        <section class="mt-10" aria-labelledby="skill-heading">
            <div class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <p class="text-xs font-bold uppercase tracking-wider text-blue-700">Teknologi</p>
                    <h2 id="skill-heading" class="mt-1 text-xl font-bold">Daftar Keahlian</h2>
                </div>
                <button id="btn-open-skill-modal" type="button" class="min-h-11 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold hover:bg-slate-50">
                    Tambah Keahlian
                </button>
            </div>
            <div id="skills-container" class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"></div>
        </section>
    </main>

    <dialog id="project-modal" class="w-[calc(100%-2rem)] max-w-lg rounded-2xl border border-slate-200 p-0 shadow-2xl backdrop:bg-slate-950/50">
        <form id="form-project" method="dialog" class="p-6">
            <div class="mb-5 flex items-center justify-between">
                <h2 id="project-modal-title" class="text-xl font-bold">Tambah Proyek Baru</h2>
                <button id="btn-close-project-modal" type="button" class="min-h-11 min-w-11 rounded-lg text-xl text-slate-500 hover:bg-slate-100" aria-label="Tutup dialog">x</button>
            </div>
            <input id="project-id" type="hidden">
            <div class="grid gap-4">
                <div>
                    <label for="judul_proyek" class="mb-1 block text-sm font-semibold">Judul Proyek *</label>
                    <input id="judul_proyek" name="judul_proyek" type="text" required maxlength="150" class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm">
                </div>
                <div>
                    <label for="kategori" class="mb-1 block text-sm font-semibold">Kategori *</label>
                    <select id="kategori" name="kategori" required class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm">
                        <option value="Web App">Web App</option>
                        <option value="Mobile App">Mobile App</option>
                        <option value="RESTful API">RESTful API</option>
                        <option value="UI/UX Design">UI/UX Design</option>
                    </select>
                </div>
                <div>
                    <label for="teknologi" class="mb-1 block text-sm font-semibold">Teknologi, pisahkan dengan koma *</label>
                    <input id="teknologi" name="teknologi" type="text" required placeholder="Laravel, Tailwind CSS, MySQL" class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm">
                </div>
                <div>
                    <label for="deskripsi" class="mb-1 block text-sm font-semibold">Deskripsi *</label>
                    <textarea id="deskripsi" name="deskripsi" rows="3" required minlength="10" class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"></textarea>
                </div>
                <div class="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label for="link_demo" class="mb-1 block text-sm font-semibold">URL Demo</label>
                        <input id="link_demo" name="link_demo" type="url" placeholder="https://..." class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm">
                    </div>
                    <div>
                        <label for="link_github" class="mb-1 block text-sm font-semibold">URL GitHub</label>
                        <input id="link_github" name="link_github" type="url" placeholder="https://github.com/..." class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm">
                    </div>
                </div>
            </div>
            <div class="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button id="btn-cancel-project" type="button" class="min-h-11 rounded-lg px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100">Batal</button>
                <button id="btn-save-project" type="submit" class="min-h-11 rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700">Simpan</button>
            </div>
        </form>
    </dialog>

    <dialog id="skill-modal" class="w-[calc(100%-2rem)] max-w-md rounded-2xl border border-slate-200 p-0 shadow-2xl backdrop:bg-slate-950/50">
        <form id="form-skill" method="dialog" class="p-6">
            <div class="mb-5 flex items-center justify-between">
                <h2 id="skill-modal-title" class="text-xl font-bold">Tambah Keahlian</h2>
                <button id="btn-close-skill-modal" type="button" class="min-h-11 min-w-11 rounded-lg text-xl text-slate-500 hover:bg-slate-100" aria-label="Tutup dialog">x</button>
            </div>
            <input id="skill-id" type="hidden">
            <div class="grid gap-4">
                <div>
                    <label for="skill-name" class="mb-1 block text-sm font-semibold">Nama Keahlian *</label>
                    <input id="skill-name" type="text" required maxlength="100" class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm">
                </div>
                <div>
                    <label for="skill-category" class="mb-1 block text-sm font-semibold">Kategori *</label>
                    <input id="skill-category" type="text" required maxlength="100" class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm">
                </div>
                <div>
                    <label for="skill-icon" class="mb-1 block text-sm font-semibold">URL Ikon</label>
                    <input id="skill-icon" type="url" maxlength="255" class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm">
                </div>
            </div>
            <div class="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button id="btn-cancel-skill" type="button" class="min-h-11 rounded-lg px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100">Batal</button>
                <button type="submit" class="min-h-11 rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700">Simpan</button>
            </div>
        </form>
    </dialog>

    <dialog id="delete-modal" class="w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-slate-200 p-6 text-center shadow-2xl backdrop:bg-slate-950/50">
        <h2 class="text-lg font-bold">Konfirmasi Hapus</h2>
        <p id="delete-message" class="mt-2 text-sm text-slate-600">Apakah Anda yakin ingin menghapus data ini?</p>
        <div class="mt-6 flex justify-center gap-3">
            <button id="btn-cancel-delete" type="button" class="min-h-11 rounded-lg px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100">Batal</button>
            <button id="btn-confirm-delete" type="button" class="min-h-11 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700">Ya, Hapus</button>
        </div>
    </dialog>

    <script src="{{ asset('js/admin.js') }}"></script>
</body>
</html>
