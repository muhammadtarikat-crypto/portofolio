const $ = (selector) => document.querySelector(selector);
const esc = (value) =>
    String(value ?? '').replace(
        /[&<>"']/g,
        (character) =>
            ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#39;',
            })[character],
    );

const API_BASE_URL =
    window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
        ? '/api/portfolio'
        : '/api/portfolio';

let allProjectsData = [];

async function getJson(url) {
    const response = await fetch(url, {
        headers: {
            Accept: 'application/json',
        },
    });

    if (!response.ok) {
        throw new Error(`${url} returned HTTP ${response.status}`);
    }

    return response.json();
}

function renderSkeleton(containerId, count = 3, type = 'project') {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (type === 'skill') {
        container.innerHTML = Array.from({ length: count })
            .map(
                () => `
                    <div class="animate-pulse rounded-xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-slate-900">
                        <div class="mb-4 h-4 w-24 rounded bg-slate-200 dark:bg-slate-700"></div>
                        <div class="grid grid-cols-2 gap-3">
                            <div class="h-8 rounded bg-slate-100 dark:bg-slate-800"></div>
                            <div class="h-8 rounded bg-slate-100 dark:bg-slate-800"></div>
                        </div>
                    </div>
                `,
            )
            .join('');
        return;
    }

    container.innerHTML = Array.from({ length: count })
        .map(
            () => `
                <div class="animate-pulse overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/10 dark:bg-slate-900">
                    <div class="h-44 bg-slate-200 dark:bg-slate-700"></div>
                    <div class="space-y-3 p-5">
                        <div class="h-5 w-2/3 rounded bg-slate-200 dark:bg-slate-700"></div>
                        <div class="h-3 w-full rounded bg-slate-100 dark:bg-slate-800"></div>
                        <div class="h-3 w-4/5 rounded bg-slate-100 dark:bg-slate-800"></div>
                    </div>
                </div>
            `,
        )
        .join('');
}

function showEmpty(containerId, message) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = `
        <p class="col-span-full rounded-xl border border-dashed border-slate-300 px-5 py-8 text-center text-sm text-slate-600 dark:border-white/20 dark:text-slate-300">
            ${esc(message)}
        </p>
    `;
}

function showLoadError(containerId, message) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = `
        <p class="col-span-full rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-center text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300" role="alert">
            ${esc(message)}
        </p>
    `;
}

function renderProfile(profile) {
    if (!profile) return;

    $('#pName').textContent = profile.name;
    $('#pHeadline').textContent = profile.headline;
    $('#pBio').textContent = profile.bio;
    $('#pPhoto').src = '/' + profile.photo;
    $('#pCv').href = '/' + profile.cv_url;
    $('#brandName').textContent = profile.name;

    document.querySelectorAll('[data-social]').forEach((anchor) => {
        const kind = anchor.dataset.social;
        if (kind === 'email') {
            anchor.href = 'mailto:' + profile.email;
            anchor.hidden = false;
            return;
        }

        const url = profile[kind];
        anchor.hidden = !url || url.includes('usernameanda');
        if (!anchor.hidden) anchor.href = url;
    });
}

async function loadProfile() {
    try {
        const result = await getJson(`${API_BASE_URL}/profile`);
        renderProfile(result.data);
    } catch (error) {
        console.error(error);
        $('#apiError').classList.remove('hidden');
    }
}

async function loadSkills() {
    const containerId = 'skills-container';
    renderSkeleton(containerId, 6, 'skill');

    try {
        const result = await getJson(`${API_BASE_URL}/skills`);
        const skills = result.data || [];
        if (skills.length === 0) {
            showEmpty(containerId, 'Belum ada keahlian yang ditambahkan.');
            return;
        }

        const groups = {};
        skills.forEach((skill) => {
            (groups[skill.category] ??= []).push(skill);
        });

        const container = document.getElementById(containerId);
        container.innerHTML = Object.entries(groups)
            .map(
                ([category, items]) => `
                    <div class="rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-white/10 dark:bg-slate-900">
                        <h3 class="mb-4 font-semibold text-blue-700 dark:text-cyan-300">${esc(category)}</h3>
                        <ul class="grid grid-cols-2 gap-3 text-sm">
                            ${items
                                .map(
                                    (skill) => `
                                        <li class="flex min-w-0 items-center gap-2">
                                            <img class="h-6 w-6 shrink-0 object-contain ${/github/.test(skill.icon) ? 'dark:invert' : ''}" src="${esc(skill.icon)}" alt="" width="24" height="24">
                                            <span class="min-w-0 truncate">${esc(skill.name)}</span>
                                        </li>
                                    `,
                                )
                                .join('')}
                        </ul>
                    </div>
                `,
            )
            .join('');
    } catch (error) {
        console.error(error);
        showLoadError(containerId, 'Keahlian belum dapat dimuat. Periksa koneksi ke server.');
    }
}

function getProjectImage(image) {
    if (!image) return '/images/project-portfolio-web.svg';
    return image.startsWith('/') ? image : '/' + image;
}

function renderProjectCards(projects) {
    const container = document.getElementById('projects-container');
    if (!container) return;

    if (projects.length === 0) {
        showEmpty('projects-container', 'Tidak ada proyek yang sesuai dengan pencarian.');
        return;
    }

    container.innerHTML = projects
        .map((project) => {
            const tags = Array.isArray(project.tags) ? project.tags : [];
            const demoUrl = project.demo_url && project.demo_url !== '#' ? project.demo_url : null;
            const repoUrl = project.repo_url && project.repo_url !== '#' ? project.repo_url : null;

            return `
                <article data-category="${esc(project.category)}" class="project flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:-translate-y-1 hover:shadow-xl dark:border-white/10 dark:bg-slate-900">
                    <img src="${esc(getProjectImage(project.image))}" alt="${esc(project.title)}" width="640" height="360" class="aspect-video w-full object-cover" onerror="this.onerror=null;this.src='/images/project-portfolio-web.svg'">
                    <div class="flex flex-1 flex-col p-5">
                        <h3 class="text-lg font-bold">${esc(project.title)}</h3>
                        <p class="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">${esc(project.description)}</p>
                        <div class="mt-3 flex flex-wrap gap-2 text-xs font-semibold text-blue-700 dark:text-cyan-300">
                            ${tags.map((tag) => `<span class="rounded bg-blue-100 px-2 py-1 dark:bg-cyan-400/10">${esc(tag)}</span>`).join('')}
                        </div>
                        ${
                            demoUrl || repoUrl
                                ? `<div class="mt-auto flex gap-3 pt-4 text-sm font-semibold">
                                    ${demoUrl ? `<a href="${esc(demoUrl)}" target="_blank" rel="noopener noreferrer" class="min-h-11 rounded-lg bg-blue-600 px-4 py-2.5 text-white hover:bg-blue-700">Demo</a>` : ''}
                                    ${repoUrl ? `<a href="${esc(repoUrl)}" target="_blank" rel="noopener noreferrer" class="min-h-11 rounded-lg border border-slate-300 px-4 py-2.5 hover:bg-slate-100 dark:border-white/20 dark:hover:bg-white/10">GitHub</a>` : ''}
                                </div>`
                                : ''
                        }
                    </div>
                </article>
            `;
        })
        .join('');
}

async function loadProjects() {
    renderSkeleton('projects-container', 3, 'project');

    try {
        const result = await getJson(`${API_BASE_URL}/projects`);
        allProjectsData = result.data || [];
        renderProjectCards(allProjectsData);

        const categories = ['all', ...new Set(allProjectsData.map((project) => project.category).filter(Boolean))];
        const filters = document.getElementById('filters');
        filters.innerHTML = categories
            .map(
                (category, index) =>
                    `<button type="button" data-filter="${esc(category)}" class="filter-btn min-h-11 rounded-full px-4 py-2 ${index === 0 ? 'bg-blue-600 text-white' : 'border border-slate-300 bg-white dark:border-white/20 dark:bg-slate-900'}">${category === 'all' ? 'Semua' : esc(category)}</button>`,
            )
            .join('');

        filters.querySelectorAll('.filter-btn').forEach((button) => {
            button.addEventListener('click', () => {
                filters.querySelectorAll('.filter-btn').forEach((item) => {
                    item.classList.remove('bg-blue-600', 'text-white');
                    item.classList.add('border', 'border-slate-300', 'bg-white', 'dark:border-white/20', 'dark:bg-slate-900');
                });
                button.classList.remove('border', 'border-slate-300', 'bg-white', 'dark:border-white/20', 'dark:bg-slate-900');
                button.classList.add('bg-blue-600', 'text-white');
                applyProjectFilter();
            });
        });
    } catch (error) {
        console.error(error);
        showLoadError('projects-container', 'Proyek belum dapat dimuat. Periksa koneksi ke server.');
    }
}

function applyProjectFilter() {
    const activeButton = document.querySelector('.filter-btn.bg-blue-600');
    const category = activeButton?.dataset.filter || 'all';
    const keyword = ($('#search-project')?.value || '').trim().toLowerCase();

    const filtered = allProjectsData.filter((project) => {
        const categoryMatches = category === 'all' || project.category === category;
        const searchText = `${project.title || ''} ${project.description || ''} ${JSON.stringify(project.tags || [])}`.toLowerCase();
        return categoryMatches && (!keyword || searchText.includes(keyword));
    });

    renderProjectCards(filtered);
}

function debounce(callback, wait = 400) {
    let timeout;
    return (...args) => {
        clearTimeout(timeout);
        timeout = setTimeout(() => callback(...args), wait);
    };
}

async function loadExperiences() {
    try {
        const result = await getJson(`${API_BASE_URL}/experiences`);
        const experiences = result.data || [];
        const timeline = document.getElementById('timeline');

        if (experiences.length === 0) {
            timeline.innerHTML = '<li class="ml-6 text-sm text-slate-500">Belum ada pengalaman atau pendidikan.</li>';
            return;
        }

        timeline.innerHTML = experiences
            .map(
                (experience) => `
                    <li class="ml-6">
                        <span class="absolute -left-[9px] h-4 w-4 rounded-full bg-blue-600 ring-4 ring-white dark:bg-cyan-400 dark:ring-slate-950" aria-hidden="true"></span>
                        <p class="text-sm font-semibold text-blue-700 dark:text-cyan-300">${esc(experience.period)}</p>
                        <h3 class="text-lg font-bold">${esc(experience.title)}</h3>
                        <p class="text-slate-500 dark:text-slate-400">${esc(experience.institution)}</p>
                        ${
                            experience.details
                                ? `<ul class="mt-2 ml-5 list-disc text-sm text-slate-600 dark:text-slate-400">${experience.details.map((detail) => `<li>${esc(detail)}</li>`).join('')}</ul>`
                                : ''
                        }
                    </li>
                `,
            )
            .join('');
    } catch (error) {
        console.error(error);
    }
}

async function loadCertificates() {
    renderSkeleton('certificates-container', 3, 'project');

    try {
        const result = await getJson(`${API_BASE_URL}/certificates`);
        const certificates = result.data || [];
        if (certificates.length === 0) {
            showEmpty('certificates-container', 'Belum ada sertifikat yang ditambahkan.');
            return;
        }

        document.getElementById('certificates-container').innerHTML = certificates
            .map(
                (certificate) => `
                    <article class="flex gap-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-slate-900">
                        <span class="text-3xl text-blue-700 dark:text-cyan-300" aria-hidden="true">◆</span>
                        <div>
                            <h3 class="font-bold">${esc(certificate.name)}</h3>
                            <p class="text-sm text-slate-500 dark:text-slate-400">${esc(certificate.issuer)}</p>
                            <p class="mt-1 text-sm font-semibold">${esc(certificate.year)}</p>
                        </div>
                    </article>
                `,
            )
            .join('');
    } catch (error) {
        console.error(error);
        showLoadError('certificates-container', 'Sertifikat belum dapat dimuat. Periksa koneksi ke server.');
    }
}

async function loadGitHubStats(username = 'muhammadtarikat-crypto') {
    const container = document.getElementById('github-stats-container');
    if (!container) return;

    try {
        const response = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
            headers: { Accept: 'application/vnd.github+json' },
        });
        if (!response.ok) throw new Error(`GitHub HTTP ${response.status}`);

        const profile = await response.json();
        container.innerHTML = `
            <a href="${esc(profile.html_url)}" target="_blank" rel="noopener noreferrer" class="inline-flex min-h-11 items-center gap-3 rounded-xl bg-slate-900 px-4 py-2 text-xs text-white shadow-sm hover:bg-slate-800 sm:text-sm">
                <img src="${esc(profile.avatar_url)}" alt="" width="24" height="24" class="h-6 w-6 rounded-full border border-slate-700">
                <span class="font-semibold">@${esc(profile.login)}</span>
                <span class="text-slate-400" aria-hidden="true">•</span>
                <span>${Number(profile.public_repos)} repositori</span>
                <span class="text-slate-400" aria-hidden="true">•</span>
                <span>${Number(profile.followers)} pengikut</span>
            </a>
        `;
    } catch (error) {
        console.warn(error);
        container.innerHTML = '<span class="text-sm text-slate-500 dark:text-slate-400">Statistik GitHub belum tersedia.</span>';
    }
}

function showToast(type, message) {
    const toast = document.getElementById('toast-notification');
    if (!toast) return;

    toast.className =
        'mb-4 rounded-xl border p-4 text-sm font-medium';
    toast.classList.add(
        type === 'success'
            ? 'border-emerald-200'
            : 'border-red-200',
    );
    toast.classList.add(
        type === 'success'
            ? 'bg-emerald-50'
            : 'bg-red-50',
        type === 'success'
            ? 'text-emerald-800'
            : 'text-red-800',
    );
    toast.textContent = `${type === 'success' ? 'Berhasil: ' : 'Pemberitahuan: '}${message}`;
    toast.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function resetFormErrors() {
    document.querySelectorAll('#contact-form [id^="error-"]').forEach((element) => {
        element.textContent = '';
        element.classList.add('hidden');
    });
    document.querySelectorAll('#contact-form input, #contact-form textarea').forEach((input) => {
        input.classList.remove('border-red-500', 'ring-2', 'ring-red-300');
        input.removeAttribute('aria-invalid');
    });
    document.getElementById('toast-notification')?.classList.add('hidden');
}

function displayValidationErrors(errors) {
    const fieldMap = {
        sender_name: 'nama_pengirim',
        sender_email: 'email_pengirim',
        subject: 'subjek',
        body: 'isi_pesan',
    };

    Object.entries(errors).forEach(([field, messages]) => {
        const inputId = fieldMap[field] || field;
        const errorElement = document.getElementById(`error-${inputId}`);
        const inputElement = document.getElementById(inputId);

        if (errorElement) {
            errorElement.textContent = messages[0];
            errorElement.classList.remove('hidden');
        }
        if (inputElement) {
            inputElement.classList.add('border-red-500', 'ring-2', 'ring-red-300');
            inputElement.setAttribute('aria-invalid', 'true');
        }
    });
}

function setSubmitLoading(isLoading) {
    const button = document.getElementById('btn-submit-message');
    const text = document.getElementById('btn-text');
    const spinner = document.getElementById('btn-spinner');
    if (!button) return;

    button.disabled = isLoading;
    if (text) text.textContent = isLoading ? 'Mengirim Pesan...' : 'Kirim Pesan Sekarang';
    spinner?.classList.toggle('hidden', !isLoading);
}

const contactForm = document.getElementById('contact-form');
contactForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    resetFormErrors();

    const payload = {
        sender_name: document.getElementById('nama_pengirim').value.trim(),
        sender_email: document.getElementById('email_pengirim').value.trim(),
        subject: document.getElementById('subjek').value.trim(),
        body: document.getElementById('isi_pesan').value.trim(),
    };

    setSubmitLoading(true);
    try {
        const response = await fetch(`${API_BASE_URL}/messages`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
            },
            body: JSON.stringify(payload),
        });

        const result = await response.json();
        if (response.status === 201) {
            showToast('success', result.message || 'Pesan Anda berhasil terkirim.');
            contactForm.reset();
        } else if (response.status === 422) {
            displayValidationErrors(result.errors || {});
            showToast('error', 'Periksa kembali kolom formulir yang bertanda merah.');
        } else if (response.status === 429) {
            showToast('error', 'Terlalu banyak pesan dikirim. Tunggu satu menit lalu coba lagi.');
        } else {
            showToast('error', result.message || 'Terjadi kesalahan saat mengirim pesan.');
        }
    } catch (error) {
        console.error(error);
        showToast('error', 'Gagal terhubung ke server. Periksa koneksi atau server backend.');
    } finally {
        setSubmitLoading(false);
    }
});

const searchInput = document.getElementById('search-project');
searchInput?.addEventListener(
    'input',
    debounce(() => applyProjectFilter(), 400),
);

$('#themeBtn')?.addEventListener('click', () => {
    const dark = document.documentElement.classList.toggle('dark');
    localStorage.theme = dark ? 'dark' : 'light';
});

const mobileMenu = $('#mobileMenu');
const menuBtn = $('#menuBtn');
const menuIcon = menuBtn?.querySelector('i');
const toggleMenu = (open) => {
    if (!mobileMenu || !menuBtn) return;
    mobileMenu.classList.toggle('hidden', !open);
    mobileMenu.classList.toggle('flex', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
    menuIcon?.classList.toggle('fa-bars', !open);
    menuIcon?.classList.toggle('fa-xmark', open);
};
menuBtn?.addEventListener('click', () => toggleMenu(mobileMenu.classList.contains('hidden')));
mobileMenu?.querySelectorAll('a').forEach((anchor) => {
    anchor.addEventListener('click', () => toggleMenu(false));
});

const currentYear = document.getElementById('currentYear');
if (currentYear) currentYear.textContent = new Date().getFullYear();

document.addEventListener('DOMContentLoaded', () => {
    console.log('Portfolio Fetch Engine Loaded');
    loadProfile();
    loadSkills();
    loadProjects();
    loadExperiences();
    loadCertificates();
    loadGitHubStats('muhammadtarikat-crypto');
});
