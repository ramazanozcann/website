/**
 * SoftMax - Main JavaScript
 * Core functionality for the website
 */

// ============================================
// Navbar Scroll Effect
// ============================================
const navbar = document.getElementById('navbar');
const navbarToggle = document.getElementById('navbarToggle');
const navbarMenu = document.getElementById('navbarMenu');

// Navbar scroll effect
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

// Mobile menu toggle
if (navbarToggle) {
    navbarToggle.addEventListener('click', () => {
        navbarMenu.classList.toggle('active');
        navbarToggle.classList.toggle('active');
    });
}

// Close mobile menu when clicking a link
document.querySelectorAll('.navbar-link').forEach(link => {
    link.addEventListener('click', () => {
        navbarMenu.classList.remove('active');
        navbarToggle.classList.remove('active');
    });
});

// ============================================
// Load Site Settings from LocalStorage
// ============================================
function loadSiteSettings() {
    try {
        const settingsKey = 'softmax_settings';
        const stored = localStorage.getItem(settingsKey);

        if (!stored) return;

        const settings = JSON.parse(stored);

        // Update navbar logo
        const navbarLogoIcon = document.querySelector('.navbar-logo .navbar-logo-icon');
        const navbarLogoText = document.querySelector('.navbar-logo span:not(.navbar-logo-icon)');

        if (navbarLogoIcon && settings.logoIcon) {
            navbarLogoIcon.textContent = settings.logoIcon;
        }
        if (navbarLogoText && settings.logoText) {
            navbarLogoText.textContent = settings.logoText;
        }

        // Update footer logo
        const footerLogoIcon = document.querySelector('.footer-logo .navbar-logo-icon');
        const footerLogoText = document.querySelector('.footer-logo span:not(.navbar-logo-icon)');

        if (footerLogoIcon && settings.logoIcon) {
            footerLogoIcon.textContent = settings.logoIcon;
        }
        if (footerLogoText && settings.logoText) {
            footerLogoText.textContent = settings.logoText;
        }

        // Update footer description
        const footerDescription = document.querySelector('.footer-description');
        if (footerDescription && settings.footerDescription) {
            footerDescription.textContent = settings.footerDescription;
        }

        // Update footer copyright
        const footerCopyright = document.querySelector('.footer-copyright');
        if (footerCopyright && settings.footerCopyright) {
            footerCopyright.textContent = settings.footerCopyright;
        }

        // Update social links
        const socialLinks = document.querySelectorAll('.footer-social-link');
        if (socialLinks.length >= 3) {
            if (settings.socialTwitter) socialLinks[0].href = settings.socialTwitter;
            if (settings.socialLinkedin) socialLinks[1].href = settings.socialLinkedin;
            if (settings.socialGithub) socialLinks[2].href = settings.socialGithub;
        }

        // Update page title with site name
        if (settings.logoText) {
            const currentTitle = document.title;
            if (currentTitle.includes('SoftMax')) {
                document.title = currentTitle.replace('SoftMax', settings.logoText);
            }
        }

        // Apply SEO settings
        applySeoSettings(settings);

    } catch (e) {
        console.error('Error loading site settings:', e);
    }
}

// Apply SEO meta tags dynamically
function applySeoSettings(settings) {
    // Update page title if SEO title is set
    if (settings.seoSiteTitle && window.location.pathname.endsWith('index.html') || window.location.pathname === '/') {
        document.title = settings.seoSiteTitle;
    }

    // Meta Description
    if (settings.seoMetaDescription) {
        let metaDesc = document.querySelector('meta[name="description"]');
        if (!metaDesc) {
            metaDesc = document.createElement('meta');
            metaDesc.name = 'description';
            document.head.appendChild(metaDesc);
        }
        metaDesc.content = settings.seoMetaDescription;
    }

    // Meta Keywords
    if (settings.seoKeywords) {
        let metaKeywords = document.querySelector('meta[name="keywords"]');
        if (!metaKeywords) {
            metaKeywords = document.createElement('meta');
            metaKeywords.name = 'keywords';
            document.head.appendChild(metaKeywords);
        }
        metaKeywords.content = settings.seoKeywords;
    }

    // Robots Meta
    if (settings.robotsMeta) {
        let metaRobots = document.querySelector('meta[name="robots"]');
        if (!metaRobots) {
            metaRobots = document.createElement('meta');
            metaRobots.name = 'robots';
            document.head.appendChild(metaRobots);
        }
        metaRobots.content = settings.robotsMeta;
    }

    // Open Graph Tags
    if (settings.ogTitle) {
        updateOrCreateMeta('og:title', settings.ogTitle, 'property');
    }
    if (settings.ogDescription) {
        updateOrCreateMeta('og:description', settings.ogDescription, 'property');
    }
    if (settings.ogImage) {
        updateOrCreateMeta('og:image', settings.ogImage, 'property');
    }
    updateOrCreateMeta('og:type', 'website', 'property');
    if (settings.seoCanonicalUrl) {
        updateOrCreateMeta('og:url', settings.seoCanonicalUrl, 'property');
    }

    // Twitter Card Tags
    updateOrCreateMeta('twitter:card', 'summary_large_image', 'name');
    if (settings.ogTitle) {
        updateOrCreateMeta('twitter:title', settings.ogTitle, 'name');
    }
    if (settings.ogDescription) {
        updateOrCreateMeta('twitter:description', settings.ogDescription, 'name');
    }
    if (settings.ogImage) {
        updateOrCreateMeta('twitter:image', settings.ogImage, 'name');
    }

    // Canonical URL
    if (settings.seoCanonicalUrl) {
        let canonical = document.querySelector('link[rel="canonical"]');
        if (!canonical) {
            canonical = document.createElement('link');
            canonical.rel = 'canonical';
            document.head.appendChild(canonical);
        }
        canonical.href = settings.seoCanonicalUrl;
    }

    // Language
    if (settings.seoLanguage) {
        document.documentElement.lang = settings.seoLanguage;
    }

    // Google Site Verification
    if (settings.googleVerification) {
        let verification = document.querySelector('meta[name="google-site-verification"]');
        if (!verification) {
            verification = document.createElement('meta');
            verification.name = 'google-site-verification';
            document.head.appendChild(verification);
        }
        verification.content = settings.googleVerification;
    }

    // Google Analytics
    if (settings.googleAnalytics && !document.getElementById('ga-script')) {
        const gaScript = document.createElement('script');
        gaScript.id = 'ga-script';
        gaScript.async = true;
        gaScript.src = `https://www.googletagmanager.com/gtag/js?id=${settings.googleAnalytics}`;
        document.head.appendChild(gaScript);

        const gaConfig = document.createElement('script');
        gaConfig.id = 'ga-config';
        gaConfig.textContent = `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${settings.googleAnalytics}');
        `;
        document.head.appendChild(gaConfig);
    }
}

// Helper function to update or create meta tags
function updateOrCreateMeta(key, value, attrType) {
    let meta = document.querySelector(`meta[${attrType}="${key}"]`);
    if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute(attrType, key);
        document.head.appendChild(meta);
    }
    meta.content = value;
}

// Load settings on page load
// Load settings on page load
loadSiteSettings();
renderWhatsApp();
renderCookieBanner();

// ============================================
// Cookie Consent Banner
// ============================================
function renderCookieBanner() {
    const cookie = Storage.getCookieSettings();
    if (!cookie || !cookie.enabled) return;

    // Check if already accepted
    if (localStorage.getItem('softmax_cookie_accepted') === 'true') return;

    const banner = document.createElement('div');
    banner.className = 'cookie-banner';
    banner.innerHTML = `
        <div class="cookie-content">
            <p>${cookie.text} <a href="${cookie.policyLink || '#'}" target="_blank">Detaylı Bilgi</a></p>
        </div>
        <div class="cookie-actions">
            <button class="btn btn-primary cookie-btn" id="acceptCookie">${cookie.buttonText}</button>
        </div>
    `;

    document.body.appendChild(banner);

    // Show with slight delay
    setTimeout(() => {
        banner.classList.add('show');
    }, 1000);

    // Handle Accept
    document.getElementById('acceptCookie').addEventListener('click', () => {
        localStorage.setItem('softmax_cookie_accepted', 'true');
        banner.classList.remove('show');
        setTimeout(() => banner.remove(), 300);
    });
}

// ============================================
// WhatsApp Widget
// ============================================
function renderWhatsApp() {
    const whatsapp = Storage.getWhatsAppSettings();

    if (!whatsapp || !whatsapp.enabled) return;

    const phone = whatsapp.phone.replace(/[^0-9]/g, '');
    const message = encodeURIComponent(whatsapp.message || '');
    const url = `https://wa.me/${phone}?text=${message}`;

    const floatBtn = document.createElement('a');
    floatBtn.href = url;
    floatBtn.className = 'whatsapp-float';
    floatBtn.target = '_blank';
    floatBtn.rel = 'noopener noreferrer';
    floatBtn.setAttribute('aria-label', 'WhatsApp ile iletişime geçin');

    floatBtn.innerHTML = `
        <svg class="whatsapp-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512">
            <path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-4-10.5-6.7z"/>
        </svg>
    `;

    document.body.appendChild(floatBtn);
}

// ============================================
// Smooth Scroll for Anchor Links
// ============================================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href !== '#') {
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                const navbarHeight = navbar.offsetHeight;
                const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - navbarHeight;
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        }
    });
});

// ============================================
// Intersection Observer for Animations
// ============================================
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('animate-in');
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

// Observe elements
document.querySelectorAll('.card, .section-header').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(el);
});

// Add animate-in class styles
document.head.insertAdjacentHTML('beforeend', `
    <style>
        .animate-in {
            opacity: 1 !important;
            transform: translateY(0) !important;
        }
    </style>
`);

// ============================================
// Active Navigation Link
// ============================================
function setActiveNavLink() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.navbar-link').forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPage) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

setActiveNavLink();

// ============================================
// Promo Banner (Dynamic)
// ============================================
function renderPromoBanner() {
    if (typeof Storage === 'undefined') return;

    const promo = Storage.getPromoSettings();
    const banner = document.getElementById('promoBanner');

    if (!banner) return;

    if (!promo.enabled) {
        banner.style.display = 'none';
        // Also reset navbar position
        const navbar = document.querySelector('.navbar');
        if (navbar) navbar.style.top = '0';
        return;
    }

    // Update text
    const textEl = banner.querySelector('.promo-text');
    if (textEl && promo.text) {
        textEl.textContent = promo.text;
    }

    // Update countdown
    const targetDate = promo.endDate ? new Date(promo.endDate) : new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);

    function updateCountdown() {
        const now = new Date();
        const diff = targetDate - now;

        if (diff <= 0) {
            const timerEl = banner.querySelector('.promo-timer');
            if (timerEl) timerEl.textContent = 'Süre doldu!';
            return;
        }

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const secs = Math.floor((diff % (1000 * 60)) / 1000);

        const daysEl = document.getElementById('countDays');
        const hoursEl = document.getElementById('countHours');
        const minsEl = document.getElementById('countMins');
        const secsEl = document.getElementById('countSecs');

        if (daysEl) daysEl.textContent = days;
        if (hoursEl) hoursEl.textContent = hours;
        if (minsEl) minsEl.textContent = mins;
        if (secsEl) secsEl.textContent = secs;
    }

    updateCountdown();
    setInterval(updateCountdown, 1000); // Update every second for real-time countdown
}

renderPromoBanner();

// ============================================
// FAQ Rendering
// ============================================
function renderFAQs() {
    const faqContainer = document.getElementById('faqList');
    if (!faqContainer || typeof Storage === 'undefined') return;

    const faqs = Storage.getFAQs().sort((a, b) => a.order - b.order);

    if (faqs.length === 0) {
        faqContainer.innerHTML = '<p class="text-center text-muted">Henüz soru eklenmemiş.</p>';
        return;
    }

    faqContainer.innerHTML = faqs.map(faq => `
        <div class="faq-item">
            <div class="faq-question">${faq.question}</div>
            <div class="faq-answer">${faq.answer}</div>
        </div>
    `).join('');
}

// Call render functions
document.addEventListener('DOMContentLoaded', () => {
    renderFAQs();
});

// ============================================
// Utility Functions
// ============================================

// Format currency
function formatCurrency(amount, currency = 'TRY') {
    return new Intl.NumberFormat('tr-TR', {
        style: 'currency',
        currency: currency,
        minimumFractionDigits: 0
    }).format(amount);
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
                top: 100px;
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
            .notification-warning {
                background: rgba(245, 158, 11, 0.9);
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

    // Auto remove after 5 seconds
    setTimeout(() => {
        notification.style.animation = 'slideIn 0.3s ease reverse';
        setTimeout(() => notification.remove(), 300);
    }, 5000);
}

// Form validation
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function validatePhone(phone) {
    const re = /^[\d\s\+\-\(\)]{10,}$/;
    return re.test(phone);
}

function validateRequired(value) {
    return value && value.trim().length > 0;
}

// ============================================
// Export for use in other scripts
// ============================================
window.SoftMax = {
    formatCurrency,
    showNotification,
    validateEmail,
    validatePhone,
    validateRequired
};
