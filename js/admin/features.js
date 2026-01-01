/**
 * SoftMax - Admin Features Management
 */

let deleteFeatureId = null;

// Check auth on load
document.addEventListener('DOMContentLoaded', () => {
    if (!checkAuth()) return;

    loadFeatures();
    setupFeatureForm();
});

// Load Features
function loadFeatures() {
    const features = Storage.getComparison().sort((a, b) => a.order - b.order);
    const plans = Storage.getPlans().sort((a, b) => a.order - b.order);
    const container = document.getElementById('featuresTable');
    const countEl = document.getElementById('featureCount');

    countEl.textContent = `${features.length} özellik`;

    if (!features.length) {
        container.innerHTML = `
            <div style="text-align: center; padding: 60px 20px; color: var(--color-text-muted);">
                <p>Henüz özellik eklenmemiş.</p>
                <button class="btn btn-primary btn-sm mt-4" onclick="openFeatureModal()">İlk Özelliği Ekle</button>
            </div>
        `;
        return;
    }

    container.innerHTML = `
        <table class="data-table">
            <thead>
                <tr>
                    <th>Özellik Adı</th>
                    ${plans.map(p => `<th>${p.name}</th>`).join('')}
                    <th>İşlemler</th>
                </tr>
            </thead>
            <tbody>
                ${features.map(feature => `
                    <tr>
                        <td><strong>${feature.name}</strong></td>
                        ${plans.map(plan => {
        const value = feature.values[plan.id];
        let display;
        if (value === true) {
            display = '<span style="color: var(--color-success);">✓</span>';
        } else if (value === false) {
            display = '<span style="color: var(--color-error);">✕</span>';
        } else {
            display = value || '-';
        }
        return `<td>${display}</td>`;
    }).join('')}
                        <td>
                            <div style="display: flex; gap: 8px;">
                                <button class="btn btn-secondary btn-sm" onclick="editFeature(${feature.id})">Düzenle</button>
                                <button class="btn btn-outline btn-sm" onclick="deleteFeature(${feature.id})" style="color: var(--color-error);">Sil</button>
                            </div>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

// Setup Feature Form
function setupFeatureForm() {
    document.getElementById('featureForm').addEventListener('submit', (e) => {
        e.preventDefault();

        const featureId = document.getElementById('featureId').value;
        const name = document.getElementById('featureName').value;
        const plans = Storage.getPlans();

        // Collect plan values
        const values = {};
        plans.forEach(plan => {
            const input = document.getElementById(`planValue_${plan.id}`);
            if (input) {
                const val = input.value.trim().toLowerCase();
                if (val === 'true' || val === 'evet' || val === '✓') {
                    values[plan.id] = true;
                } else if (val === 'false' || val === 'hayır' || val === '✕') {
                    values[plan.id] = false;
                } else {
                    values[plan.id] = input.value.trim() || false;
                }
            }
        });

        if (featureId) {
            // Update
            Storage.updateComparisonFeature(featureId, { name, values });
            showNotification('Özellik güncellendi!', 'success');
        } else {
            // Add
            Storage.addComparisonFeature({ name, values });
            showNotification('Özellik eklendi!', 'success');
        }

        closeFeatureModal();
        loadFeatures();
    });
}

// Open Feature Modal
function openFeatureModal(featureId = null) {
    const modal = document.getElementById('featureModal');
    const title = document.getElementById('featureModalTitle');
    const form = document.getElementById('featureForm');
    const plans = Storage.getPlans().sort((a, b) => a.order - b.order);
    const planValuesContainer = document.getElementById('planValuesContainer');

    form.reset();
    document.getElementById('featureId').value = '';

    // Generate plan value inputs
    planValuesContainer.innerHTML = plans.map(plan => `
        <div class="form-group">
            <label class="form-label" for="planValue_${plan.id}">${plan.name} Planı Değeri</label>
            <input type="text" class="form-input" id="planValue_${plan.id}" 
                   placeholder="Değer veya true/false">
        </div>
    `).join('');

    if (featureId) {
        title.textContent = 'Özellik Düzenle';
        const feature = Storage.getComparison().find(f => f.id === featureId);
        if (feature) {
            document.getElementById('featureId').value = feature.id;
            document.getElementById('featureName').value = feature.name;

            // Fill plan values
            plans.forEach(plan => {
                const input = document.getElementById(`planValue_${plan.id}`);
                if (input && feature.values[plan.id] !== undefined) {
                    const val = feature.values[plan.id];
                    input.value = val === true ? 'true' : (val === false ? 'false' : val);
                }
            });
        }
    } else {
        title.textContent = 'Yeni Özellik Ekle';
    }

    modal.classList.add('active');
}

// Close Feature Modal
function closeFeatureModal() {
    document.getElementById('featureModal').classList.remove('active');
}

// Edit Feature
function editFeature(id) {
    openFeatureModal(id);
}

// Delete Feature
function deleteFeature(id) {
    deleteFeatureId = id;
    document.getElementById('deleteModal').classList.add('active');
}

// Confirm Delete
function confirmDelete() {
    if (deleteFeatureId) {
        Storage.deleteComparisonFeature(deleteFeatureId);
        showNotification('Özellik silindi!', 'success');
        loadFeatures();
    }
    closeDeleteModal();
}

// Close Delete Modal
function closeDeleteModal() {
    document.getElementById('deleteModal').classList.remove('active');
    deleteFeatureId = null;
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
window.openFeatureModal = openFeatureModal;
window.closeFeatureModal = closeFeatureModal;
window.editFeature = editFeature;
window.deleteFeature = deleteFeature;
window.confirmDelete = confirmDelete;
window.closeDeleteModal = closeDeleteModal;
