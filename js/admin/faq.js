document.addEventListener('DOMContentLoaded', () => {
    // Check auth
    if (!Storage.isLoggedIn()) {
        window.location.href = 'index.html';
        return;
    }

    loadFAQs();
    setupEventListeners();
});

// Load FAQs
function loadFAQs() {
    const faqs = Storage.getFAQs();
    const tbody = document.getElementById('faqTableBody');

    tbody.innerHTML = faqs.sort((a, b) => a.order - b.order).map((faq, index) => `
        <tr>
            <td>
                <span class="order-badge">${faq.order}</span>
            </td>
            <td>
                <div style="font-weight: 500;">${faq.question}</div>
            </td>
            <td>
                <div style="max-width: 400px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--color-text-muted);">
                    ${faq.answer}
                </div>
            </td>
            <td>
                <div class="action-buttons">
                    <button class="btn-icon" onclick="editFAQ(${faq.id})" title="Düzenle">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                        </svg>
                    </button>
                    <button class="btn-icon delete" onclick="deleteFAQ(${faq.id})" title="Sil">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        </svg>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Setup Event Listeners
function setupEventListeners() {
    document.getElementById('faqForm').addEventListener('submit', handleFormSubmit);
}

// Handle Form Submit
function handleFormSubmit(e) {
    e.preventDefault();

    const id = document.getElementById('faqId').value;
    const faqData = {
        question: document.getElementById('faqQuestion').value,
        answer: document.getElementById('faqAnswer').value,
        order: parseInt(document.getElementById('faqOrder').value)
    };

    if (id) {
        Storage.updateFAQ(id, faqData);
        showNotification('Soru başarıyla güncellendi', 'success');
    } else {
        Storage.addFAQ(faqData);
        showNotification('Yeni soru başarıyla eklendi', 'success');
    }

    closeModal('faqModal');
    loadFAQs();
}

// Edit FAQ
function editFAQ(id) {
    const faqs = Storage.getFAQs();
    const faq = faqs.find(f => f.id === id);

    if (faq) {
        document.getElementById('faqId').value = faq.id;
        document.getElementById('faqQuestion').value = faq.question;
        document.getElementById('faqAnswer').value = faq.answer;
        document.getElementById('faqOrder').value = faq.order;

        document.getElementById('modalTitle').textContent = 'Soruyu Düzenle';
        openModal('faqModal');
    }
}

// Delete FAQ
function deleteFAQ(id) {
    if (confirm('Bu soruyu silmek istediğinizden emin misiniz?')) {
        Storage.deleteFAQ(id);
        showNotification('Soru silindi', 'success');
        loadFAQs();
    }
}

// Utility for Modal
window.openModal = function (modalId) {
    const modal = document.getElementById(modalId);
    modal.style.display = 'flex';
    if (modalId === 'faqModal' && !document.getElementById('faqId').value) {
        // Reset form if adding new
        document.getElementById('faqForm').reset();
        document.getElementById('faqId').value = '';
        document.getElementById('modalTitle').textContent = 'Yeni Soru Ekle';

        // Set default order
        const faqs = Storage.getFAQs();
        document.getElementById('faqOrder').value = faqs.length + 1;
    }
}

window.closeModal = function (modalId) {
    const modal = document.getElementById(modalId);
    modal.style.display = 'none';
}

// Logout function
function logout() {
    Storage.logout();
    window.location.href = 'index.html';
}

// Toggle sidebar for mobile
function toggleSidebar() {
    const sidebar = document.getElementById('adminSidebar');
    const overlay = document.getElementById('sidebarOverlay');
    sidebar.classList.toggle('open');
    overlay.classList.toggle('active');
}
