const token = localStorage.getItem('admin_token');
const adminName = localStorage.getItem('admin_name');

if (!token) {
    window.location.href = '/admin/login';
} else {
    verifySession();
}

function escapeHtml(value) {
    const element = document.createElement('span');
    element.textContent = value ?? '';
    return element.innerHTML;
}

async function verifySession() {
    try {
        const response = await fetch('/api/me', {
            headers: {
                Accept: 'application/json',
                Authorization: `Bearer ${token}`,
            },
        });

        if (response.status === 401) {
            clearSession();
            return;
        }

        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const result = await response.json();
        const greeting = document.getElementById('admin-greeting');
        if (greeting) greeting.textContent = `Halo, ${result.data.name || adminName || 'Admin'}`;
    } catch (error) {
        console.error(error);
        showAlert('error', 'Sesi admin tidak dapat diverifikasi.');
    }
}

function clearSession() {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_name');
    window.location.href = '/admin/login';
}

function showAlert(type, message) {
    const alertBox = document.getElementById('dashboard-alert');
    if (!alertBox) return;

    alertBox.textContent = message;
    alertBox.className = 'mb-6 rounded-xl border p-4 text-sm font-medium';
    alertBox.classList.add(
        type === 'success'
            ? 'border-emerald-200'
            : 'border-red-200',
        type === 'success'
            ? 'bg-emerald-50'
            : 'bg-red-50',
        type === 'success'
            ? 'text-emerald-800'
            : 'text-red-800',
    );
    alertBox.classList.remove('hidden');

    window.clearTimeout(showAlert.timeout);
    showAlert.timeout = window.setTimeout(() => alertBox.classList.add('hidden'), 4000);
}

async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
            ...(options.headers || {}),
        },
    });

    if (response.status === 401) {
        clearSession();
        throw new Error('Unauthenticated');
    }

    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
        const message = result.message || 'Permintaan gagal diproses.';
        const error = new Error(message);
        error.errors = result.errors || {};
        throw error;
    }

    return result;
}

const projectModal = document.getElementById('project-modal');
const projectForm = document.getElementById('form-project');
const deleteModal = document.getElementById('delete-modal');
let deleteTarget = null;

document.getElementById('btn-logout')?.addEventListener('click', async () => {
    try {
        await apiRequest('/api/logout', { method: 'POST' });
    } catch (error) {
        console.warn(error);
    } finally {
        clearSession();
    }
});

async function fetchProjects() {
    const tableBody = document.getElementById('projects-table-body');
    if (!tableBody) return;

    try {
        const result = await apiRequest('/api/admin/projects');
        const projects = result.data || [];

        if (projects.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="4" class="px-4 py-8 text-center text-slate-500">Belum ada proyek. Gunakan tombol Tambah Proyek.</td></tr>';
            return;
        }

        tableBody.innerHTML = projects.map((project) => {
            const technology = Array.isArray(project.teknologi)
                ? project.teknologi.join(', ')
                : (project.teknologi || '-');

            return `
                <tr class="hover:bg-slate-50">
                    <td class="px-4 py-4 font-semibold">${escapeHtml(project.title || project.judul_proyek)}</td>
                    <td class="px-4 py-4"><span class="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">${escapeHtml(project.category || project.kategori)}</span></td>
                    <td class="px-4 py-4 text-xs text-slate-600">${escapeHtml(technology)}</td>
                    <td class="px-4 py-4 text-right">
                        <button type="button" data-edit-project="${project.id}" class="min-h-11 rounded-lg px-3 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50">Edit</button>
                        <button type="button" data-delete-project="${project.id}" data-project-title="${escapeHtml(project.title || project.judul_proyek)}" class="min-h-11 rounded-lg px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50">Hapus</button>
                    </td>
                </tr>
            `;
        }).join('');
    } catch (error) {
        tableBody.innerHTML = '<tr><td colspan="4" class="px-4 py-8 text-center text-red-700">Gagal memuat data proyek.</td></tr>';
        showAlert('error', error.message);
    }
}

function openProjectModal(project = null) {
    projectForm.reset();
    document.getElementById('project-id').value = project?.id || '';
    document.getElementById('project-modal-title').textContent = project ? 'Edit Proyek' : 'Tambah Proyek Baru';

    if (project) {
        document.getElementById('judul_proyek').value = project.title || project.judul_proyek || '';
        document.getElementById('kategori').value = project.category || project.kategori || 'Web App';
        document.getElementById('teknologi').value = Array.isArray(project.tags)
            ? project.tags.join(', ')
            : (project.teknologi || '');
        document.getElementById('deskripsi').value = project.description || project.deskripsi || '';
        document.getElementById('link_demo').value = project.demo_url || project.link_demo || '';
        document.getElementById('link_github').value = project.repo_url || project.link_github || '';
    }

    projectModal.showModal();
}

document.getElementById('btn-open-project-modal')?.addEventListener('click', () => openProjectModal());
document.getElementById('btn-close-project-modal')?.addEventListener('click', () => projectModal.close());
document.getElementById('btn-cancel-project')?.addEventListener('click', () => projectModal.close());

document.getElementById('projects-table-body')?.addEventListener('click', async (event) => {
    const editButton = event.target.closest('[data-edit-project]');
    if (editButton) {
        const projectId = editButton.dataset.editProject;
        try {
            const result = await apiRequest(`/api/admin/projects/${projectId}`);
            openProjectModal(result.data);
        } catch (error) {
            showAlert('error', error.message);
        }
    }

    const deleteButton = event.target.closest('[data-delete-project]');
    if (deleteButton) {
        deleteTarget = {
            type: 'project',
            id: deleteButton.dataset.deleteProject,
            title: deleteButton.dataset.projectTitle,
        };
        document.getElementById('delete-message').textContent =
            `Hapus proyek "${deleteTarget.title}"? Tindakan ini tidak dapat dibatalkan.`;
        deleteModal.showModal();
    }
});

projectForm?.addEventListener('submit', async (event) => {
    event.preventDefault();

    const projectId = document.getElementById('project-id').value;
    const isEdit = Boolean(projectId);
    const technology = document.getElementById('teknologi').value
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);

    const payload = {
        title: document.getElementById('judul_proyek').value.trim(),
        judul_proyek: document.getElementById('judul_proyek').value.trim(),
        category: document.getElementById('kategori').value,
        kategori: document.getElementById('kategori').value,
        description: document.getElementById('deskripsi').value.trim(),
        deskripsi: document.getElementById('deskripsi').value.trim(),
        tags: technology,
        teknologi: technology.join(', '),
        image: 'images/project-portfolio-web.svg',
        gambar: 'images/project-portfolio-web.svg',
        demo_url: document.getElementById('link_demo').value.trim() || null,
        link_demo: document.getElementById('link_demo').value.trim() || null,
        repo_url: document.getElementById('link_github').value.trim() || null,
        link_github: document.getElementById('link_github').value.trim() || null,
    };

    const button = document.getElementById('btn-save-project');
    button.disabled = true;

    try {
        const result = await apiRequest(
            isEdit ? `/api/admin/projects/${projectId}` : '/api/admin/projects',
            {
                method: isEdit ? 'PUT' : 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            },
        );

        projectModal.close();
        showAlert('success', result.message);
        await fetchProjects();
    } catch (error) {
        showAlert('error', error.message);
    } finally {
        button.disabled = false;
    }
});

async function fetchSkills() {
    const container = document.getElementById('skills-container');
    if (!container) return;

    try {
        const result = await apiRequest('/api/admin/skills');
        const skills = result.data || [];

        if (skills.length === 0) {
            container.innerHTML = '<p class="rounded-xl border border-dashed border-slate-300 p-6 text-sm text-slate-500">Belum ada keahlian. Gunakan tombol Tambah Keahlian.</p>';
            return;
        }

        container.innerHTML = skills.map((skill) => `
            <article class="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
                <div class="min-w-0">
                    <h3 class="truncate font-bold">${escapeHtml(skill.name)}</h3>
                    <p class="mt-1 text-sm text-slate-500">${escapeHtml(skill.category)}</p>
                </div>
                <div class="flex shrink-0 gap-1">
                    <button type="button" data-edit-skill="${skill.id}" class="min-h-11 rounded-lg px-3 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50">Edit</button>
                    <button type="button" data-delete-skill="${skill.id}" data-skill-name="${escapeHtml(skill.name)}" class="min-h-11 rounded-lg px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50">Hapus</button>
                </div>
            </article>
        `).join('');
    } catch (error) {
        container.innerHTML = '<p class="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">Gagal memuat data keahlian.</p>';
        showAlert('error', error.message);
    }
}

const skillModal = document.getElementById('skill-modal');
const skillForm = document.getElementById('form-skill');

function openSkillModal(skill = null) {
    skillForm.reset();
    document.getElementById('skill-id').value = skill?.id || '';
    document.getElementById('skill-modal-title').textContent = skill ? 'Edit Keahlian' : 'Tambah Keahlian';

    if (skill) {
        document.getElementById('skill-name').value = skill.name || '';
        document.getElementById('skill-category').value = skill.category || '';
        document.getElementById('skill-icon').value = skill.icon || '';
    }

    skillModal.showModal();
}

document.getElementById('btn-open-skill-modal')?.addEventListener('click', () => openSkillModal());
document.getElementById('btn-close-skill-modal')?.addEventListener('click', () => skillModal.close());
document.getElementById('btn-cancel-skill')?.addEventListener('click', () => skillModal.close());

document.getElementById('skills-container')?.addEventListener('click', async (event) => {
    const editButton = event.target.closest('[data-edit-skill]');
    if (editButton) {
        try {
            const result = await apiRequest('/api/admin/skills');
            const skill = (result.data || []).find((item) => item.id === Number(editButton.dataset.editSkill));
            openSkillModal(skill);
        } catch (error) {
            showAlert('error', error.message);
        }
    }

    const deleteButton = event.target.closest('[data-delete-skill]');
    if (deleteButton) {
        deleteTarget = {
            type: 'skill',
            id: deleteButton.dataset.deleteSkill,
            title: deleteButton.dataset.skillName,
        };
        document.getElementById('delete-message').textContent =
            `Hapus keahlian "${deleteTarget.title}"? Tindakan ini tidak dapat dibatalkan.`;
        deleteModal.showModal();
    }
});

skillForm?.addEventListener('submit', async (event) => {
    event.preventDefault();

    const skillId = document.getElementById('skill-id').value;
    const isEdit = Boolean(skillId);
    const payload = {
        name: document.getElementById('skill-name').value.trim(),
        category: document.getElementById('skill-category').value.trim(),
        icon: document.getElementById('skill-icon').value.trim(),
        sort: 0,
    };

    try {
        const result = await apiRequest(
            isEdit ? `/api/admin/skills/${skillId}` : '/api/admin/skills',
            {
                method: isEdit ? 'PUT' : 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            },
        );

        skillModal.close();
        showAlert('success', result.message);
        await fetchSkills();
    } catch (error) {
        showAlert('error', error.message);
    }
});

document.getElementById('btn-cancel-delete')?.addEventListener('click', () => {
    deleteModal.close();
    deleteTarget = null;
});

document.getElementById('btn-confirm-delete')?.addEventListener('click', async () => {
    if (!deleteTarget) return;

    const url = deleteTarget.type === 'project'
        ? `/api/admin/projects/${deleteTarget.id}`
        : `/api/admin/skills/${deleteTarget.id}`;

    try {
        const result = await apiRequest(url, { method: 'DELETE' });
        deleteModal.close();
        showAlert('success', result.message);
        deleteTarget = null;

        if (url.includes('/projects/')) await fetchProjects();
        else await fetchSkills();
    } catch (error) {
        showAlert('error', error.message);
    }
});

fetchProjects();
fetchSkills();
