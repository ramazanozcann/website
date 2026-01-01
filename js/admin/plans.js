/**
 * SoftMax - Admin Plans Management
 */

// State
let currentPlanId = null;
let features = [];
let deleteId = null;

// Check auth on load
document.addEventListener('DOMContentLoaded', () => {
    if (!checkAuth()) return;

    loadPlans();
    setupPlanForm();
    setupFeatureInput();
});

// Load all plans
function loadPlans() {
    const plans = Storage.getPlans().sort((a, b) => a.order - b.order);
    const container = document.getElementById('plansTable');

    if (plans.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📦</div>
                <h3>Henüz plan yok</h3>
                <p>Yeni bir plan ekleyerek başlayın</p>
            </div>
        `;
        return;
    }

    container.innerHTML = `
        <table class="data-table">
            <thead>
                <tr>
                    <th>Plan Adı</th>
                    <th>Aylık Fiyat</th>
                    <th>Yıllık Fiyat</th>
                    <th>Özellikler</th>
                    <th>Durum</th>
                    <th>İşlemler</th>
                </tr>
            </thead>
            <tbody>
                ${plans.map(plan => `
                    <tr>
                        <td><strong>${plan.name}</strong></td>
                        <td>₺${plan.price.toLocaleString('tr-TR')}</td>
                        <td>₺${plan.yearlyPrice.toLocaleString('tr-TR')}</td>
                        <td>${plan.features.length} özellik</td>
                        <td>
                            ${plan.featured
            ? '<span class="status-badge approved">Öne Çıkan</span>'
            : '<span class="status-badge pending">Normal</span>'
        }
                        </td>
                        <td>
                            <div class="action-btns">
                                <button class="action-btn edit" onclick="editPlan(${plan.id})" title="Düzenle">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                                    </svg>
                                </button>
                                <button class="action-btn delete" onclick="deletePlan(${plan.id})" title="Sil">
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

// Open plan modal for new plan
function openPlanModal() {
    currentPlanId = null;
    features = [];

    document.getElementById('planModalTitle').textContent = 'Yeni Plan Ekle';
    document.getElementById('planForm').reset();
    document.getElementById('planSubmitBtn').textContent = 'Kaydet';
    renderFeatures();

    document.getElementById('planModal').classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Close plan modal
function closePlanModal() {
    document.getElementById('planModal').classList.remove('active');
    document.body.style.overflow = '';
}

// Edit plan
function editPlan(id) {
    const plan = Storage.getPlanById(id);
    if (!plan) return;

    currentPlanId = id;
    features = [...plan.features];

    document.getElementById('planModalTitle').textContent = 'Planı Düzenle';
    document.getElementById('planId').value = id;
    document.getElementById('planName').value = plan.name;
    document.getElementById('planPrice').value = plan.price;
    document.getElementById('planYearlyPrice').value = plan.yearlyPrice;
    document.getElementById('planDescription').value = plan.description;
    document.getElementById('planFeatured').checked = plan.featured;
    document.getElementById('planSubmitBtn').textContent = 'Güncelle';

    renderFeatures();

    document.getElementById('planModal').classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Delete plan - show confirmation
function deletePlan(id) {
    deleteId = id;
    document.getElementById('deleteModal').classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Close delete modal
function closeDeleteModal() {
    deleteId = null;
    document.getElementById('deleteModal').classList.remove('active');
    document.body.style.overflow = '';
}

// Confirm delete
function confirmDelete() {
    if (deleteId) {
        Storage.deletePlan(deleteId);
        loadPlans();
        showNotification('Plan başarıyla silindi', 'success');
    }
    closeDeleteModal();
}

// Setup plan form submission
function setupPlanForm() {
    document.getElementById('planForm').addEventListener('submit', (e) => {
        e.preventDefault();

        const planData = {
            name: document.getElementById('planName').value.trim(),
            price: parseInt(document.getElementById('planPrice').value),
            yearlyPrice: parseInt(document.getElementById('planYearlyPrice').value),
            description: document.getElementById('planDescription').value.trim(),
            features: features,
            featured: document.getElementById('planFeatured').checked
        };

        if (currentPlanId) {
            Storage.updatePlan(currentPlanId, planData);
            showNotification('Plan başarıyla güncellendi', 'success');
        } else {
            Storage.addPlan(planData);
            showNotification('Plan başarıyla eklendi', 'success');
        }

        closePlanModal();
        loadPlans();
    });
}

// Feature management
function setupFeatureInput() {
    const input = document.getElementById('featureInput');
    input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            addFeature();
        }
    });
}

function addFeature() {
    const input = document.getElementById('featureInput');
    const value = input.value.trim();

    if (value && !features.includes(value)) {
        features.push(value);
        renderFeatures();
        input.value = '';
    }
}

function removeFeature(index) {
    features.splice(index, 1);
    renderFeatures();
}

function renderFeatures() {
    const container = document.getElementById('featureTags');
    container.innerHTML = features.map((feature, index) => `
        <span class="feature-tag">
            ${feature}
            <span class="feature-tag-remove" onclick="removeFeature(${index})">×</span>
        </span>
    `).join('');
}

// Show notification
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <span>${message}</span>
        <button class="notification-close" onclick="this.parentElement.remove()">×</button>
    `;

    // Add styles if not exists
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
                max-width: 400px;
            }
            .notification-success {
                background: rgba(34, 197, 94, 0.9);
                color: white;
            }
            .notification-error {
                background: rgba(239, 68, 68, 0.9);
                color: white;
            }
            .notification-close {
                background: none;
                border: none;
                color: inherit;
                font-size: 20px;
                cursor: pointer;
                padding: 0;
                line-height: 1;
            }
            @keyframes slideIn {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
        `;
        document.head.appendChild(styles);
    }

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideIn 0.3s ease reverse';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Toggle sidebar
function toggleSidebar() {
    const sidebar = document.getElementById('adminSidebar');
    const overlay = document.getElementById('sidebarOverlay');

    sidebar.classList.toggle('active');
    overlay.classList.toggle('active');
}

// Export
window.openPlanModal = openPlanModal;
window.closePlanModal = closePlanModal;
window.editPlan = editPlan;
window.deletePlan = deletePlan;
window.closeDeleteModal = closeDeleteModal;
window.confirmDelete = confirmDelete;
window.addFeature = addFeature;
window.removeFeature = removeFeature;
window.toggleSidebar = toggleSidebar;
