/**
 * SoftMax - Admin Dashboard
 */

// Check auth on load
document.addEventListener('DOMContentLoaded', () => {
    if (!checkAuth()) return;

    loadStats();
    loadRecentDemos();
});

// Load statistics
function loadStats() {
    const stats = Storage.getStats();

    document.getElementById('statPlans').textContent = stats.totalPlans;
    document.getElementById('statDemos').textContent = stats.totalDemos;
    document.getElementById('statCustomers').textContent = stats.totalCustomers;
    document.getElementById('statPending').textContent = stats.pendingDemos;

    // Animate numbers
    animateNumbers();
}

// Animate stat numbers
function animateNumbers() {
    document.querySelectorAll('.stat-card-value').forEach(el => {
        const target = parseInt(el.textContent);
        let current = 0;
        const increment = target / 20;
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                current = target;
                clearInterval(timer);
            }
            el.textContent = Math.floor(current);
        }, 50);
    });
}

// Load recent demo requests
function loadRecentDemos() {
    const demos = Storage.getDemos().slice(0, 5);
    const container = document.getElementById('recentDemos');

    if (demos.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📋</div>
                <h3>Henüz demo talebi yok</h3>
                <p>Yeni talepler burada görünecek</p>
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
                    <th>Şirket</th>
                    <th>Tarih</th>
                    <th>Durum</th>
                </tr>
            </thead>
            <tbody>
                ${demos.map(demo => `
                    <tr>
                        <td><strong>${demo.firstName} ${demo.lastName}</strong></td>
                        <td>${demo.email}</td>
                        <td>${demo.company || '-'}</td>
                        <td>${formatDate(demo.createdAt)}</td>
                        <td><span class="status-badge ${demo.status}">${getStatusText(demo.status)}</span></td>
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

// Toggle sidebar
function toggleSidebar() {
    const sidebar = document.getElementById('adminSidebar');
    const overlay = document.getElementById('sidebarOverlay');

    sidebar.classList.toggle('active');
    overlay.classList.toggle('active');
}

// Export
window.toggleSidebar = toggleSidebar;
