/**
 * SoftMax - Admin Settings Page
 */

// Check auth on load
document.addEventListener('DOMContentLoaded', () => {
    if (!checkAuth()) return;

    loadSettings();
    setupForms();
    setupLivePreview();
});

// Load current settings
function loadSettings() {
    const settings = Storage.getSettings();

    // Logo settings
    document.getElementById('logoIcon').value = settings.logoIcon || 'S';
    document.getElementById('logoText').value = settings.logoText || 'SoftMax';
    document.getElementById('previewIcon').textContent = settings.logoIcon || 'S';
    document.getElementById('previewText').textContent = settings.logoText || 'SoftMax';

    // Update sidebar logo
    document.getElementById('sidebarLogoIcon').textContent = settings.logoIcon || 'S';
    document.getElementById('sidebarLogoText').textContent = settings.logoText || 'SoftMax';

    // Footer settings
    document.getElementById('footerDescription').value = settings.footerDescription || '';
    document.getElementById('footerCopyright').value = settings.footerCopyright || '';

    // Social media
    document.getElementById('socialTwitter').value = settings.socialTwitter || '';
    document.getElementById('socialLinkedin').value = settings.socialLinkedin || '';
    document.getElementById('socialGithub').value = settings.socialGithub || '';
    document.getElementById('socialInstagram').value = settings.socialInstagram || '';

    // Contact info (footer)
    document.getElementById('contactEmail').value = settings.contactEmail || '';
    document.getElementById('contactPhone').value = settings.contactPhone || '';
    document.getElementById('contactAddress').value = settings.contactAddress || '';

    // Contact page settings
    document.getElementById('contactPageEmail').value = settings.contactEmail || '';
    document.getElementById('contactSupportEmail').value = settings.contactSupportEmail || '';
    document.getElementById('contactPagePhone').value = settings.contactPhone || '';
    document.getElementById('contactWorkingHours').value = settings.contactWorkingHours || '';
    document.getElementById('contactPageAddress').value = settings.contactAddress || '';
    document.getElementById('contactLiveSupport').value = settings.contactLiveSupport || '';
    document.getElementById('contactMapEmbed').value = settings.contactMapEmbed || '';

    // SEO settings
    document.getElementById('seoSiteTitle').value = settings.seoSiteTitle || '';
    document.getElementById('seoMetaDescription').value = settings.seoMetaDescription || '';
    document.getElementById('seoKeywords').value = settings.seoKeywords || '';
    document.getElementById('ogTitle').value = settings.ogTitle || '';
    document.getElementById('ogDescription').value = settings.ogDescription || '';
    document.getElementById('ogImage').value = settings.ogImage || '';
    document.getElementById('seoCanonicalUrl').value = settings.seoCanonicalUrl || '';
    document.getElementById('seoLanguage').value = settings.seoLanguage || 'tr';
    document.getElementById('robotsMeta').value = settings.robotsMeta || 'index, follow';
    document.getElementById('googleVerification').value = settings.googleVerification || '';
    document.getElementById('googleAnalytics').value = settings.googleAnalytics || '';

    // KVKK text
    document.getElementById('kvkkText').value = settings.kvkkText || '';

    // Homepage settings
    const homepage = Storage.getHomepageSettings();
    document.getElementById('heroBadge').value = homepage.heroBadge || '';
    document.getElementById('heroTitle').value = homepage.heroTitle || '';
    document.getElementById('heroDescription').value = homepage.heroDescription || '';
    document.getElementById('heroBtnPrimaryText').value = homepage.heroBtnPrimaryText || '';
    document.getElementById('heroBtnPrimaryLink').value = homepage.heroBtnPrimaryLink || '';
    document.getElementById('heroBtnSecondaryText').value = homepage.heroBtnSecondaryText || '';
    document.getElementById('heroBtnSecondaryLink').value = homepage.heroBtnSecondaryLink || '';

    // WhatsApp settings
    const whatsapp = Storage.getWhatsAppSettings();
    document.getElementById('whatsappEnabled').checked = whatsapp.enabled || false;
    document.getElementById('whatsappPhone').value = whatsapp.phone || '';
    document.getElementById('whatsappMessage').value = whatsapp.message || '';

    // Cookie settings
    const cookie = Storage.getCookieSettings();
    document.getElementById('cookieEnabled').checked = cookie.enabled || false;
    document.getElementById('cookieText').value = cookie.text || '';
    document.getElementById('cookiePolicyLink').value = cookie.policyLink || '';
    document.getElementById('cookieButtonText').value = cookie.buttonText || '';

    // Promo settings
    const promo = Storage.getPromoSettings();
    document.getElementById('promoEnabled').checked = promo.enabled || false;
    document.getElementById('promoText').value = promo.text || '';
    document.getElementById('promoEndDate').value = promo.endDate || '';
}

// Setup live preview for logo
function setupLivePreview() {
    const iconInput = document.getElementById('logoIcon');
    const textInput = document.getElementById('logoText');
    const previewIcon = document.getElementById('previewIcon');
    const previewText = document.getElementById('previewText');

    iconInput.addEventListener('input', () => {
        previewIcon.textContent = iconInput.value || 'S';
    });

    textInput.addEventListener('input', () => {
        previewText.textContent = textInput.value || 'SoftMax';
    });
}

// Setup form submissions
function setupForms() {
    // Logo form
    document.getElementById('logoForm').addEventListener('submit', (e) => {
        e.preventDefault();

        const settings = Storage.getSettings();
        settings.logoIcon = document.getElementById('logoIcon').value || 'S';
        settings.logoText = document.getElementById('logoText').value || 'SoftMax';

        Storage.saveSettings(settings);

        // Update sidebar immediately
        document.getElementById('sidebarLogoIcon').textContent = settings.logoIcon;
        document.getElementById('sidebarLogoText').textContent = settings.logoText;

        showNotification('Logo ayarları kaydedildi!', 'success');
    });

    // Footer form
    document.getElementById('footerForm').addEventListener('submit', (e) => {
        e.preventDefault();

        const settings = Storage.getSettings();
        settings.footerDescription = document.getElementById('footerDescription').value;
        settings.footerCopyright = document.getElementById('footerCopyright').value;
        settings.socialTwitter = document.getElementById('socialTwitter').value;
        settings.socialLinkedin = document.getElementById('socialLinkedin').value;
        settings.socialGithub = document.getElementById('socialGithub').value;
        settings.socialInstagram = document.getElementById('socialInstagram').value;
        settings.contactEmail = document.getElementById('contactEmail').value;
        settings.contactPhone = document.getElementById('contactPhone').value;
        settings.contactAddress = document.getElementById('contactAddress').value;

        Storage.saveSettings(settings);
        showNotification('Footer ayarları kaydedildi!', 'success');
    });

    // Contact page form
    document.getElementById('contactPageForm').addEventListener('submit', (e) => {
        e.preventDefault();

        const settings = Storage.getSettings();
        settings.contactEmail = document.getElementById('contactPageEmail').value;
        settings.contactSupportEmail = document.getElementById('contactSupportEmail').value;
        settings.contactPhone = document.getElementById('contactPagePhone').value;
        settings.contactWorkingHours = document.getElementById('contactWorkingHours').value;
        settings.contactAddress = document.getElementById('contactPageAddress').value;
        settings.contactLiveSupport = document.getElementById('contactLiveSupport').value;
        settings.contactMapEmbed = document.getElementById('contactMapEmbed').value;

        Storage.saveSettings(settings);

        // Also update footer form fields to keep them in sync
        document.getElementById('contactEmail').value = settings.contactEmail;
        document.getElementById('contactPhone').value = settings.contactPhone;
        document.getElementById('contactAddress').value = settings.contactAddress;

        showNotification('İletişim sayfası ayarları kaydedildi!', 'success');
    });

    // SEO form
    document.getElementById('seoForm').addEventListener('submit', (e) => {
        e.preventDefault();

        const settings = Storage.getSettings();
        settings.seoSiteTitle = document.getElementById('seoSiteTitle').value;
        settings.seoMetaDescription = document.getElementById('seoMetaDescription').value;
        settings.seoKeywords = document.getElementById('seoKeywords').value;
        settings.ogTitle = document.getElementById('ogTitle').value;
        settings.ogDescription = document.getElementById('ogDescription').value;
        settings.ogImage = document.getElementById('ogImage').value;
        settings.seoCanonicalUrl = document.getElementById('seoCanonicalUrl').value;
        settings.seoLanguage = document.getElementById('seoLanguage').value;
        settings.robotsMeta = document.getElementById('robotsMeta').value;
        settings.googleVerification = document.getElementById('googleVerification').value;
        settings.googleAnalytics = document.getElementById('googleAnalytics').value;

        Storage.saveSettings(settings);
        showNotification('SEO ayarları kaydedildi! Değişiklikler tüm sayfalara uygulandı.', 'success');
    });

    // KVKK Form
    document.getElementById('kvkkForm').addEventListener('submit', (e) => {
        e.preventDefault();

        const settings = Storage.getSettings();
        settings.kvkkText = document.getElementById('kvkkText').value;

        Storage.saveSettings(settings);
        showNotification('KVKK Aydınlatma Metni kaydedildi!', 'success');
    });

    // Homepage Form
    document.getElementById('homepageForm').addEventListener('submit', (e) => {
        e.preventDefault();

        const homepage = {
            heroBadge: document.getElementById('heroBadge').value,
            heroTitle: document.getElementById('heroTitle').value,
            heroDescription: document.getElementById('heroDescription').value,
            heroBtnPrimaryText: document.getElementById('heroBtnPrimaryText').value,
            heroBtnPrimaryLink: document.getElementById('heroBtnPrimaryLink').value,
            heroBtnSecondaryText: document.getElementById('heroBtnSecondaryText').value,
            heroBtnSecondaryLink: document.getElementById('heroBtnSecondaryLink').value
        };

        Storage.saveHomepageSettings(homepage);
        showNotification('Ana sayfa ayarları kaydedildi!', 'success');
    });

    // WhatsApp Form
    document.getElementById('whatsappForm').addEventListener('submit', (e) => {
        e.preventDefault();

        const whatsapp = {
            enabled: document.getElementById('whatsappEnabled').checked,
            phone: document.getElementById('whatsappPhone').value,
            message: document.getElementById('whatsappMessage').value
        };

        Storage.saveWhatsAppSettings(whatsapp);
        showNotification('WhatsApp ayarları kaydedildi!', 'success');
    });

    // Cookie Form
    document.getElementById('cookieForm').addEventListener('submit', (e) => {
        e.preventDefault();

        const cookie = {
            enabled: document.getElementById('cookieEnabled').checked,
            text: document.getElementById('cookieText').value,
            policyLink: document.getElementById('cookiePolicyLink').value,
            buttonText: document.getElementById('cookieButtonText').value
        };

        Storage.saveCookieSettings(cookie);
        showNotification('Çerez ayarları kaydedildi!', 'success');
    });

    // Promo Form
    document.getElementById('promoForm').addEventListener('submit', (e) => {
        e.preventDefault();

        const promo = {
            enabled: document.getElementById('promoEnabled').checked,
            text: document.getElementById('promoText').value,
            endDate: document.getElementById('promoEndDate').value
        };

        Storage.savePromoSettings(promo);
        showNotification('İndirim ayarları kaydedildi!', 'success');
    });
}

// Reset KVKK to default
function resetKvkkToDefault() {
    const defaultKvkk = `<h3>Veri Sorumlusu</h3>
<p>SoftMax Yazılım A.Ş. ("Şirket") olarak kişisel verilerinizin güvenliği hususuna azami hassasiyet göstermekteyiz.</p>

<h3>Kişisel Verilerin İşlenme Amacı</h3>
<p>Kişisel verileriniz; hizmetlerimizden faydalanabilmeniz, tarafınıza özel hizmet sunulabilmesi, iletişim faaliyetleri ve müşteri ilişkileri yönetimi kapsamında işlenmektedir.</p>

<h3>Kişisel Verilerin Aktarılması</h3>
<p>Kişisel verileriniz, hizmetin ifası için gerekli olduğu durumlarda iş ortaklarımızla ve yasal yükümlülükler kapsamında yetkili kamu kurum ve kuruluşlarıyla paylaşılabilmektedir.</p>

<h3>Kişisel Veri Toplamanın Yöntemi ve Hukuki Sebebi</h3>
<p>Kişisel verileriniz, web sitemiz ve diğer kanallar aracılığıyla elektronik ortamda toplanmaktadır.</p>

<h3>Haklarınız</h3>
<p>KVKK'nın 11. maddesi uyarınca; kişisel verilerinizin işlenip işlenmediğini öğrenme, işlenmişse buna ilişkin bilgi talep etme, işlenme amacını öğrenme ve amacına uygun kullanılıp kullanılmadığını öğrenme haklarına sahipsiniz.</p>`;

    document.getElementById('kvkkText').value = defaultKvkk;

    const settings = Storage.getSettings();
    settings.kvkkText = defaultKvkk;
    Storage.saveSettings(settings);

    showNotification('KVKK metni varsayılana sıfırlandı!', 'success');
}

// Export
window.resetKvkkToDefault = resetKvkkToDefault;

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
            .logo-preview {
                display: inline-flex;
                align-items: center;
                gap: 8px;
                padding: 16px 24px;
                background: var(--glass-bg);
                border: 1px solid var(--glass-border);
                border-radius: 12px;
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
