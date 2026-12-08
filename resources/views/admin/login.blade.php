<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Login Administrator - Panel Portofolio</title>
    @vite(['resources/css/app.css'])
</head>
<body class="min-h-screen bg-slate-100 text-slate-900 antialiased">
    <main class="flex min-h-screen items-center justify-center p-4">
        <section class="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8" aria-labelledby="login-title">
            <header class="mb-8 text-center">
                <div class="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-xl bg-blue-600 text-xl font-bold text-white" aria-hidden="true">A</div>
                <h1 id="login-title" class="text-2xl font-bold">Login Administrator</h1>
                <p class="mt-2 text-sm text-slate-600">Masuk untuk mengelola portofolio.</p>
            </header>

            <div id="login-error" class="mb-4 hidden rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700" role="alert"></div>

            <form id="form-login" class="space-y-5">
                <div>
                    <label for="email" class="mb-1 block text-sm font-semibold">Email Administrator</label>
                    <input id="email" name="email" type="email" autocomplete="email" required class="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600">
                </div>
                <div>
                    <label for="password" class="mb-1 block text-sm font-semibold">Kata Sandi</label>
                    <input id="password" name="password" type="password" autocomplete="current-password" required class="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600">
                </div>
                <button id="btn-login" type="submit" class="min-h-11 w-full rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60">
                    Masuk ke Dashboard
                </button>
            </form>

            <a href="/" class="mt-6 block text-center text-sm font-semibold text-slate-600 hover:text-blue-700">
                Kembali ke halaman utama
            </a>
        </section>
    </main>

    <script>
        if (localStorage.getItem('admin_token')) {
            window.location.href = '/admin/dashboard';
        }

        const form = document.getElementById('form-login');
        const errorBox = document.getElementById('login-error');
        const button = document.getElementById('btn-login');

        form.addEventListener('submit', async (event) => {
            event.preventDefault();
            errorBox.classList.add('hidden');
            button.disabled = true;
            button.textContent = 'Memverifikasi...';

            try {
                const response = await fetch('/api/login', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json',
                    },
                    body: JSON.stringify({
                        email: document.getElementById('email').value.trim(),
                        password: document.getElementById('password').value,
                    }),
                });
                const data = await response.json();

                if (response.ok && data.status === 'success') {
                    localStorage.setItem('admin_token', data.data.token);
                    localStorage.setItem('admin_name', data.data.user.name);
                    window.location.href = '/admin/dashboard';
                    return;
                }

                errorBox.textContent = data.message || 'Login gagal. Periksa kembali email dan kata sandi.';
                errorBox.classList.remove('hidden');
            } catch {
                errorBox.textContent = 'Gagal terhubung ke server backend.';
                errorBox.classList.remove('hidden');
            } finally {
                button.disabled = false;
                button.textContent = 'Masuk ke Dashboard';
            }
        });
    </script>
</body>
</html>
