/**
 * SoftMax - Admin Demo Requests Management
 */

// State
let currentFilter = '';
let currentDemoId = null;

// Check auth on load
document.addEventListener('DOMContentLoaded', () => {
    if (!checkAuth()) return;

    loadDemos();
});

// Load all demo requests
function loadDemos() {
    let demos = Storage.getDemos();

    // Apply filter
    if (currentFilter) {
        demos = demos.filter(d => d.status === currentFilter);
    }

    const container = document.getElementById('demosTable');
    const countEl = document.getElementById('demoCount');

    countEl.textContent = `${demos.length} talep`;

    if (demos.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📋</div>
                <h3>Henüz demo talebi yok</h3>
                <p>${currentFilter ? 'Bu filtreye uygun talep bulunamadı' : 'Yeni talepler burada görünecek'}</p>
            </div>
        `;
        return;
    }

    container.innerHTML = `
        <table class="data-table">
            <thead>
                <tr>
                    <th>Ad Soyad</th>
                    <th>E-posta</th>
                    <th>Telefon</th>
                    <th>Şirket</th>
                    <th>Plan</th>
                    <th>Tarih</th>
                    <th>Durum</th>
                    <th>İşlemler</th>
                </tr>
            </thead>
            <tbody>
                ${demos.map(demo => `
                    <tr>
                        <td><strong>${demo.firstName} ${demo.lastName}</strong></td>
                        <td>${demo.email}</td>
                        <td>${demo.phone}</td>
                        <td>${demo.company || '-'}</td>
                        <td>${demo.planName || '-'}</td>
                        <td>${formatDate(demo.createdAt)}</td>
                        <td><span class="status-badge ${demo.status}">${getStatusText(demo.status)}</span></td>
                        <td>
                            <div class="action-btns">
                                <button class="action-btn" onclick="viewDemo(${demo.id})" title="Detay">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                                        <circle cx="12" cy="12" r="3"/>
                                    </svg>
                                </button>
                                ${demo.status === 'pending' ? `
                                    <button class="action-btn approve" onclick="updateStatus(${demo.id}, 'approved')" title="Onayla">
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                            <path d="M20 6L9 17l-5-5"/>
                                        </svg>
                                    </button>
                                    <button class="action-btn reject" onclick="updateStatus(${demo.id}, 'rejected')" title="Reddet">
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                            <path d="M18 6L6 18M6 6l12 12"/>
                                        </svg>
                                    </button>
                                ` : ''}
                                <button class="action-btn delete" onclick="deleteDemo(${demo.id})" title="Sil">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                        <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                                    </svg>
                                </button>
                            </div>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

// Filter demos
function filterDemos() {
    currentFilter = document.getElementById('statusFilter').value;
    loadDemos();
}

// View demo detail
function viewDemo(id) {
    const demos = Storage.getDemos();
    const demo = demos.find(d => d.id === id);
    if (!demo) return;

    currentDemoId = id;

    const content = document.getElementById('demoDetailContent');
    content.innerHTML = `
        <div style="display: grid; gap: 16px;">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
                <div>
                    <p style="color: var(--color-text-muted); font-size: 12px; margin-bottom: 4px;">Ad Soyad</p>
                    <p style="font-weight: 500;">${demo.firstName} ${demo.lastName}</p>
                </div>
                <div>
                    <p style="color: var(--color-text-muted); font-size: 12px; margin-bottom: 4px;">Durum</p>
                    <span class="status-badge ${demo.status}">${getStatusText(demo.status)}</span>
                </div>
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
                <div>
                    <p style="color: var(--color-text-muted); font-size: 12px; margin-bottom: 4px;">E-posta</p>
                    <p><a href="mailto:${demo.email}" style="color: var(--color-accent-primary);">${demo.email}</a></p>
                </div>
                <div>
                    <p style="color: var(--color-text-muted); font-size: 12px; margin-bottom: 4px;">Telefon</p>
                    <p><a href="tel:${demo.phone}" style="color: var(--color-accent-primary);">${demo.phone}</a></p>
                </div>
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
                <div>
                    <p style="color: var(--color-text-muted); font-size: 12px; margin-bottom: 4px;">Şirket</p>
                    <p>${demo.company || '-'}</p>
                </div>
                <div>
                    <p style="color: var(--color-text-muted); font-size: 12px; margin-bottom: 4px;">İlgilenilen Plan</p>
                    <p>${demo.planName || '-'}</p>
                </div>
            </div>
            <div>
                <p style="color: var(--color-text-muted); font-size: 12px; margin-bottom: 4px;">Tarih</p>
                <p>${formatDate(demo.createdAt)}</p>
            </div>
            ${demo.message ? `
                <div>
                    <p style="color: var(--color-text-muted); font-size: 12px; margin-bottom: 4px;">Mesaj</p>
                    <p style="background: var(--glass-bg); padding: 12px; border-radius: 8px; border: 1px solid var(--glass-border);">${demo.message}</p>
                </div>
            ` : ''}
        </div>
    `;

    const actions = document.getElementById('demoDetailActions');
    if (demo.status === 'pending') {
        actions.innerHTML = `
            <button class="btn btn-secondary" style="flex: 1;" onclick="closeDetailModal()">Kapat</button>
            <button class="btn btn-primary" style="flex: 1; background: var(--color-error);" onclick="updateStatusFromModal('rejected')">Reddet</button>
            <button class="btn btn-primary" style="flex: 1;" onclick="updateStatusFromModal('approved')">Onayla</button>
        `;
    } else {
        actions.innerHTML = `
            <button class="btn btn-secondary" style="flex: 1;" onclick="closeDetailModal()">Kapat</button>
        `;
    }

    document.getElementById('demoDetailModal').classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Close detail modal
function closeDetailModal() {
    document.getElementById('demoDetailModal').classList.remove('active');
    document.body.style.overflow = '';
    currentDemoId = null;
}

// Update status
function updateStatus(id, status) {
    Storage.updateDemoStatus(id, status);
    loadDemos();
    showNotification(`Talep ${status === 'approved' ? 'onaylandı' : 'reddedildi'}`, 'success');
}

// Update status from modal
function updateStatusFromModal(status) {
    if (currentDemoId) {
        updateStatus(currentDemoId, status);
        closeDetailModal();
    }
}

// Delete demo
function deleteDemo(id) {
    if (confirm('Bu talebi silmek istediğinizden emin misiniz?')) {
        Storage.deleteDemo(id);
        loadDemos();
        showNotification('Talep silindi', 'success');
    }
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('tr-TR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Get status text
function getStatusText(status) {
    const statusMap = {
        pending: 'Bekliyor',
        approved: 'Onaylandı',
        rejected: 'Reddedildi'
    };
    return statusMap[status] || status;
}

// Show notification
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
window.filterDemos = filterDemos;
window.viewDemo = viewDemo;
window.closeDetailModal = closeDetailModal;
window.updateStatus = updateStatus;
window.updateStatusFromModal = updateStatusFromModal;
window.deleteDemo = deleteDemo;
window.toggleSidebar = toggleSidebar;
