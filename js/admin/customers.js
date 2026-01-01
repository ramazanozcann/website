/**
 * SoftMax - Admin Customers Management
 */

// Check auth on load
document.addEventListener('DOMContentLoaded', () => {
    if (!checkAuth()) return;

    loadStats();
    loadCustomers();
});

// Load stats
function loadStats() {
    const stats = Storage.getStats();

    document.getElementById('totalCustomers').textContent = stats.totalCustomers;
    document.getElementById('activeCustomers').textContent = stats.activeCustomers;
    document.getElementById('totalRevenue').textContent = '₺' + stats.totalRevenue.toLocaleString('tr-TR');
}

// Load all customers
function loadCustomers() {
    const customers = Storage.getCustomers();
    const container = document.getElementById('customersTable');
    const countEl = document.getElementById('customerCount');

    countEl.textContent = `${customers.length} müşteri`;

    if (customers.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">👥</div>
                <h3>Henüz müşteri yok</h3>
                <p>Ödeme yapan müşteriler burada görünecek</p>
            </div>
        `;
        return;
    }

    container.innerHTML = `
        <table class="data-table">
            <thead>
                <tr>
                    <th>Müşteri</th>
                    <th>E-posta</th>
                    <th>Plan</th>
                    <th>Ödeme</th>
                    <th>Tarih</th>
                    <th>Durum</th>
                </tr>
            </thead>
            <tbody>
                ${customers.map(customer => `
                    <tr>
                        <td><strong>${customer.name}</strong></td>
                        <td>${customer.email}</td>
                        <td>${customer.planName}</td>
                        <td>₺${customer.planPrice.toLocaleString('tr-TR')}/${customer.billingPeriod === 'yearly' ? 'yıl' : 'ay'}</td>
                        <td>${formatDate(customer.createdAt)}</td>
                        <td><span class="status-badge ${customer.status}">${customer.status === 'active' ? 'Aktif' : 'Pasif'}</span></td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('tr-TR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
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
