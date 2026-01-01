/**
 * SoftMax - Admin Testimonials Management
 */

let deleteTestimonialId = null;

// Check auth on load
document.addEventListener('DOMContentLoaded', () => {
    if (!checkAuth()) return;

    loadTestimonials();
    setupTestimonialForm();
});

// Load Testimonials
function loadTestimonials() {
    const testimonials = Storage.getTestimonials().sort((a, b) => a.order - b.order);
    const container = document.getElementById('testimonialsTable');
    const countEl = document.getElementById('testimonialCount');

    countEl.textContent = `${testimonials.length} yorum`;

    if (!testimonials.length) {
        container.innerHTML = `
            <div style="text-align: center; padding: 60px 20px; color: var(--color-text-muted);">
                <p>Henüz müşteri yorumu eklenmemiş.</p>
                <button class="btn btn-primary btn-sm mt-4" onclick="openTestimonialModal()">İlk Yorumu Ekle</button>
            </div>
        `;
        return;
    }

    container.innerHTML = `
        <table class="data-table">
            <thead>
                <tr>
                    <th>Müşteri</th>
                    <th>Şirket</th>
                    <th>Yorum</th>
                    <th>İşlemler</th>
                </tr>
            </thead>
            <tbody>
                ${testimonials.map(t => `
                    <tr>
                        <td>
                            <strong>${t.name}</strong>
                            <br><span style="color: var(--color-text-muted); font-size: 12px;">${t.title}</span>
                        </td>
                        <td>${t.company}</td>
                        <td style="max-width: 300px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">"${t.content.substring(0, 50)}..."</td>
                        <td>
                            <div style="display: flex; gap: 8px;">
                                <button class="btn btn-secondary btn-sm" onclick="editTestimonial(${t.id})">Düzenle</button>
                                <button class="btn btn-outline btn-sm" onclick="deleteTestimonial(${t.id})" style="color: var(--color-error);">Sil</button>
                            </div>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

// Setup Testimonial Form
function setupTestimonialForm() {
    document.getElementById('testimonialForm').addEventListener('submit', (e) => {
        e.preventDefault();

        const testimonialId = document.getElementById('testimonialId').value;
        const data = {
            name: document.getElementById('testimonialName').value,
            title: document.getElementById('testimonialTitle').value,
            company: document.getElementById('testimonialCompany').value,
            content: document.getElementById('testimonialContent').value
        };

        if (testimonialId) {
            Storage.updateTestimonial(testimonialId, data);
            showNotification('Yorum güncellendi!', 'success');
        } else {
            Storage.addTestimonial(data);
            showNotification('Yorum eklendi!', 'success');
        }

        closeTestimonialModal();
        loadTestimonials();
    });
}

// Open Testimonial Modal
function openTestimonialModal(testimonialId = null) {
    const modal = document.getElementById('testimonialModal');
    const title = document.getElementById('testimonialModalTitle');
    const form = document.getElementById('testimonialForm');

    form.reset();
    document.getElementById('testimonialId').value = '';

    if (testimonialId) {
        title.textContent = 'Yorumu Düzenle';
        const testimonial = Storage.getTestimonials().find(t => t.id === testimonialId);
        if (testimonial) {
            document.getElementById('testimonialId').value = testimonial.id;
            document.getElementById('testimonialName').value = testimonial.name;
            document.getElementById('testimonialTitle').value = testimonial.title;
            document.getElementById('testimonialCompany').value = testimonial.company;
            document.getElementById('testimonialContent').value = testimonial.content;
        }
    } else {
        title.textContent = 'Yeni Yorum Ekle';
    }

    modal.classList.add('active');
}

// Close Testimonial Modal
function closeTestimonialModal() {
    document.getElementById('testimonialModal').classList.remove('active');
}

// Edit Testimonial
function editTestimonial(id) {
    openTestimonialModal(id);
}

// Delete Testimonial
function deleteTestimonial(id) {
    deleteTestimonialId = id;
    document.getElementById('deleteModal').classList.add('active');
}

// Confirm Delete
function confirmDelete() {
    if (deleteTestimonialId) {
        Storage.deleteTestimonial(deleteTestimonialId);
        showNotification('Yorum silindi!', 'success');
        loadTestimonials();
    }
    closeDeleteModal();
}

// Close Delete Modal
function closeDeleteModal() {
    document.getElementById('deleteModal').classList.remove('active');
    deleteTestimonialId = null;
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
window.openTestimonialModal = openTestimonialModal;
window.closeTestimonialModal = closeTestimonialModal;
window.editTestimonial = editTestimonial;
window.deleteTestimonial = deleteTestimonial;
window.confirmDelete = confirmDelete;
window.closeDeleteModal = closeDeleteModal;
