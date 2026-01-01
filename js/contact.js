/**
 * SoftMax - Contact Page JavaScript
 */

// Load contact settings on page load
document.addEventListener('DOMContentLoaded', () => {
    loadContactSettings();
    setupContactForm();
});

// Load contact settings from localStorage
function loadContactSettings() {
    try {
        const settings = Storage.getSettings();

        // Update email
        const emailLink = document.getElementById('contactEmailLink');
        if (emailLink && settings.contactEmail) {
            emailLink.href = `mailto:${settings.contactEmail}`;
            emailLink.textContent = settings.contactEmail;
        }

        // Update support email
        const supportEmailLink = document.getElementById('contactSupportEmailLink');
        if (supportEmailLink && settings.contactSupportEmail) {
            supportEmailLink.href = `mailto:${settings.contactSupportEmail}`;
            supportEmailLink.textContent = settings.contactSupportEmail;
        }

        // Update phone
        const phoneLink = document.getElementById('contactPhoneLink');
        if (phoneLink && settings.contactPhone) {
            const phoneNumber = settings.contactPhone.replace(/\s/g, '');
            phoneLink.href = `tel:${phoneNumber}`;
            phoneLink.textContent = settings.contactPhone;
        }

        // Update working hours
        const workingHours = document.getElementById('contactWorkingHours');
        if (workingHours && settings.contactWorkingHours) {
            workingHours.textContent = settings.contactWorkingHours;
        }

        // Update address
        const addressText = document.getElementById('contactAddressText');
        if (addressText && settings.contactAddress) {
            addressText.innerHTML = settings.contactAddress.replace(/\n/g, '<br>');
        }

        // Update live support text
        const liveSupportText = document.getElementById('contactLiveSupportText');
        if (liveSupportText && settings.contactLiveSupport) {
            liveSupportText.textContent = settings.contactLiveSupport;
        }

        // Update map embed
        const mapPlaceholder = document.getElementById('mapPlaceholder');
        if (mapPlaceholder && settings.contactMapEmbed) {
            mapPlaceholder.innerHTML = settings.contactMapEmbed;
            mapPlaceholder.style.height = 'auto';
            mapPlaceholder.style.padding = '0';
        }

    } catch (e) {
        console.error('Error loading contact settings:', e);
    }
}

// Setup contact form
function setupContactForm() {
    const form = document.getElementById('contactForm');
    if (!form) return;

    form.addEventListener('submit', function (e) {
        e.preventDefault();

        const btn = this.querySelector('button[type="submit"]');
        const btnText = document.getElementById('contactBtnText');
        const originalText = btnText.textContent;

        btn.disabled = true;
        btnText.innerHTML = '<span class="spinner"></span> Gönderiliyor...';

        // Add spinner styles if not exists
        if (!document.getElementById('spinner-styles')) {
            const style = document.createElement('style');
            style.id = 'spinner-styles';
            style.textContent = `
                .spinner {
                    display: inline-block;
                    width: 16px;
                    height: 16px;
                    border: 2px solid rgba(255,255,255,0.3);
                    border-radius: 50%;
                    border-top-color: white;
                    animation: spin 1s ease-in-out infinite;
                    margin-right: 8px;
                }
                @keyframes spin {
                    to { transform: rotate(360deg); }
                }
            `;
            document.head.appendChild(style);
        }

        setTimeout(() => {
            btn.disabled = false;
            btnText.textContent = originalText;
            form.reset();
            SoftMax.showNotification('Mesajınız başarıyla gönderildi!', 'success');
        }, 1500);
    });
}
