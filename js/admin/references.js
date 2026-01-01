/**
 * SoftMax - Admin References Management
 */

let deleteReferenceId = null;

// Check auth on load
document.addEventListener('DOMContentLoaded', () => {
    if (!checkAuth()) return;

    loadReferences();
    setupReferenceForm();
});

// Load References
function loadReferences() {
    const references = Storage.getReferences().sort((a, b) => a.order - b.order);
    const container = document.getElementById('referencesTable');
    const countEl = document.getElementById('referenceCount');

    countEl.textContent = `${references.length} referans`;

    if (!references.length) {
        container.innerHTML = `
            <div style="text-align: center; padding: 60px 20px; color: var(--color-text-muted);">
                <p>Henüz referans eklenmemiş.</p>
                <button class="btn btn-primary btn-sm mt-4" onclick="openReferenceModal()">İlk Referansı Ekle</button>
            </div>
        `;
        return;
    }

    container.innerHTML = `
        <table class="data-table">
            <thead>
                <tr>
                    <th>Logo</th>
                    <th>Şirket Adı</th>
                    <th>Web Sitesi</th>
                    <th>İşlemler</th>
                </tr>
            </thead>
            <tbody>
                ${references.map(r => {
        const initials = r.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
        const logoDisplay = r.logo
            ? `<img src="${r.logo}" alt="${r.name}" style="width: 40px; height: 40px; object-fit: contain; border-radius: 8px;">`
            : `<div style="width: 40px; height: 40px; background: var(--color-accent-gradient); border-radius: 8px; display: flex; align-items: center; justify-content: center; font-weight: 600; color: white;">${initials}</div>`;

        return `
                        <tr>
                            <td>${logoDisplay}</td>
                            <td><strong>${r.name}</strong></td>
                            <td>${r.website ? `<a href="${r.website}" target="_blank" style="color: var(--color-primary);">${r.website}</a>` : '-'}</td>
                            <td>
                                <div style="display: flex; gap: 8px;">
                                    <button class="btn btn-secondary btn-sm" onclick="editReference(${r.id})">Düzenle</button>
                                    <button class="btn btn-outline btn-sm" onclick="deleteReference(${r.id})" style="color: var(--color-error);">Sil</button>
                                </div>
                            </td>
                        </tr>
                    `;
    }).join('')}
            </tbody>
        </table>
    `;
}

// Setup Reference Form
function setupReferenceForm() {
    document.getElementById('referenceForm').addEventListener('submit', (e) => {
        e.preventDefault();

        const referenceId = document.getElementById('referenceId').value;
        const data = {
            name: document.getElementById('referenceName').value,
            logo: document.getElementById('referenceLogo').value,
            website: document.getElementById('referenceWebsite').value
        };

        if (referenceId) {
            Storage.updateReference(referenceId, data);
            showNotification('Referans güncellendi!', 'success');
        } else {
            Storage.addReference(data);
            showNotification('Referans eklendi!', 'success');
        }

        closeReferenceModal();
        loadReferences();
    });
}

// Open Reference Modal
function openReferenceModal(referenceId = null) {
    const modal = document.getElementById('referenceModal');
    const title = document.getElementById('referenceModalTitle');
    const form = document.getElementById('referenceForm');

    form.reset();
    document.getElementById('referenceId').value = '';

    if (referenceId) {
        title.textContent = 'Referansı Düzenle';
        const reference = Storage.getReferences().find(r => r.id === referenceId);
        if (reference) {
            document.getElementById('referenceId').value = reference.id;
            document.getElementById('referenceName').value = reference.name;
            document.getElementById('referenceLogo').value = reference.logo || '';
            document.getElementById('referenceWebsite').value = reference.website || '';
        }
    } else {
        title.textContent = 'Yeni Referans Ekle';
    }

    modal.classList.add('active');
}

// Close Reference Modal
function closeReferenceModal() {
    document.getElementById('referenceModal').classList.remove('active');
}

// Edit Reference
function editReference(id) {
    openReferenceModal(id);
}

// Delete Reference
function deleteReference(id) {
    deleteReferenceId = id;
    document.getElementById('deleteModal').classList.add('active');
}

// Confirm Delete
function confirmDelete() {
    if (deleteReferenceId) {
        Storage.deleteReference(deleteReferenceId);
        showNotification('Referans silindi!', 'success');
        loadReferences();
    }
    closeDeleteModal();
}

// Close Delete Modal
function closeDeleteModal() {
    document.getElementById('deleteModal').classList.remove('active');
    deleteReferenceId = null;
}

// Show Notification
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <span>${message}</span>
        <button class="notification-close" onclick="this.parentElement.remove()">×</button>
    `;

    if (!document.getElementById('notification-styles')) {
        const styles = document.createElement('style');
        styles.id = 'notification-styles';
        styles.textContent = `
            .notification {
                position: fixed;
                top: 80px;
                right: 20px;
                padding: 16px 24px;
                border-radius: 8px;
                display: flex;
                align-items: center;
                gap: 12px;
                z-index: 10000;
                animation: slideIn 0.3s ease;
            }
            .notification-success { background: rgba(34, 197, 94, 0.9); color: white; }
            .notification-error { background: rgba(239, 68, 68, 0.9); color: white; }
            .notification-close { background: none; border: none; color: inherit; font-size: 20px; cursor: pointer; }
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `;
        document.head.appendChild(styles);
    }

    document.body.appendChild(notification);
    setTimeout(() => { notification.remove(); }, 3000);
}

// Toggle sidebar
function toggleSidebar() {
    const sidebar = document.getElementById('adminSidebar');
    const overlay = document.getElementById('sidebarOverlay');
    sidebar.classList.toggle('active');
    overlay.classList.toggle('active');
}

// Export
window.toggleSidebar = toggleSidebar;
window.openReferenceModal = openReferenceModal;
window.closeReferenceModal = closeReferenceModal;
window.editReference = editReference;
window.deleteReference = deleteReference;
window.confirmDelete = confirmDelete;
window.closeDeleteModal = closeDeleteModal;
