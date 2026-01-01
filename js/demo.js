/**
 * SoftMax - Demo Page JavaScript
 */

// DOM Elements
const demoForm = document.getElementById('demoForm');
const planSelect = document.getElementById('planSelect');
const successOverlay = document.getElementById('successOverlay');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadPlans();
    setupFormValidation();
});

// Load Plans into Select
function loadPlans() {
    const plans = Storage.getPlans();

    plans.forEach(plan => {
        const option = document.createElement('option');
        option.value = plan.id;
        option.textContent = `${plan.name} - ₺${plan.price}/ay`;
        planSelect.appendChild(option);
    });
}

// Form Validation
function setupFormValidation() {
    const form = demoForm;
    const fields = {
        firstName: {
            validate: (value) => SoftMax.validateRequired(value),
            message: 'Ad alanı zorunludur'
        },
        lastName: {
            validate: (value) => SoftMax.validateRequired(value),
            message: 'Soyad alanı zorunludur'
        },
        email: {
            validate: (value) => SoftMax.validateEmail(value),
            message: 'Geçerli bir e-posta adresi girin'
        },
        phone: {
            validate: (value) => SoftMax.validatePhone(value),
            message: 'Geçerli bir telefon numarası girin'
        }
    };

    // Real-time validation
    Object.keys(fields).forEach(fieldName => {
        const input = document.getElementById(fieldName);
        const errorSpan = document.getElementById(fieldName + 'Error');

        if (input) {
            input.addEventListener('blur', () => {
                validateField(input, fields[fieldName], errorSpan);
            });

            input.addEventListener('input', () => {
                if (input.classList.contains('error')) {
                    validateField(input, fields[fieldName], errorSpan);
                }
            });
        }
    });

    // Form submit
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        let isValid = true;

        // Validate all fields
        Object.keys(fields).forEach(fieldName => {
            const input = document.getElementById(fieldName);
            const errorSpan = document.getElementById(fieldName + 'Error');

            if (!validateField(input, fields[fieldName], errorSpan)) {
                isValid = false;
            }
        });

        // Check privacy agreement
        const privacyCheckbox = document.getElementById('privacyAgreement');
        if (!privacyCheckbox.checked) {
            showValidationAlert('KVKK Aydınlatma Metni\'ni kabul etmelisiniz');
            isValid = false;
        }

        if (!isValid) {
            // Count missing fields
            const missingFields = document.querySelectorAll('.form-input.error').length;
            if (missingFields > 0) {
                showValidationAlert(`Lütfen zorunlu alanları doldurunuz (${missingFields} alan eksik)`);
            }
            return;
        }

        submitForm();
    });
}

// Show Validation Alert
function showValidationAlert(message) {
    // Remove existing alert
    const existingAlert = document.querySelector('.validation-alert');
    if (existingAlert) existingAlert.remove();

    // Create alert element
    const alert = document.createElement('div');
    alert.className = 'validation-alert active';
    alert.innerHTML = `
        <div class="validation-alert-content">
            <span class="validation-alert-icon">⚠️</span>
            <span class="validation-alert-message">${message}</span>
            <button class="validation-alert-close" onclick="this.parentElement.parentElement.remove()">×</button>
        </div>
    `;

    document.body.appendChild(alert);

    // Auto remove after 5 seconds
    setTimeout(() => {
        if (alert.parentElement) {
            alert.classList.remove('active');
            setTimeout(() => alert.remove(), 300);
        }
    }, 5000);
}

function validateField(input, rules, errorSpan) {
    const value = input.value.trim();
    const isValid = rules.validate(value);

    if (!isValid) {
        input.classList.add('error');
        if (errorSpan) {
            errorSpan.textContent = rules.message;
        }
        return false;
    } else {
        input.classList.remove('error');
        if (errorSpan) {
            errorSpan.textContent = '';
        }
        return true;
    }
}

function submitForm() {
    const submitBtn = document.getElementById('submitBtn');
    const submitBtnText = document.getElementById('submitBtnText');
    const originalText = submitBtnText.textContent;

    // Show loading state
    submitBtn.disabled = true;
    submitBtnText.innerHTML = '<span class="spinner"></span> Gönderiliyor...';

    // Collect form data
    const formData = {
        firstName: document.getElementById('firstName').value.trim(),
        lastName: document.getElementById('lastName').value.trim(),
        email: document.getElementById('email').value.trim(),
        phone: document.getElementById('phone').value.trim(),
        company: document.getElementById('company').value.trim(),
        planId: document.getElementById('planSelect').value,
        message: document.getElementById('message').value.trim()
    };

    // Get plan name if selected
    if (formData.planId) {
        const plan = Storage.getPlanById(formData.planId);
        if (plan) {
            formData.planName = plan.name;
        }
    }

    // Simulate API call
    setTimeout(() => {
        // Save to storage
        Storage.addDemo(formData);

        // Reset button
        submitBtn.disabled = false;
        submitBtnText.textContent = originalText;

        // Show success overlay
        showSuccess();
    }, 1500);
}

function showSuccess() {
    successOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// KVKK Modal Functions
function openKvkkModal() {
    const modal = document.getElementById('kvkkModal');
    const body = document.getElementById('kvkkModalBody');

    // Load KVKK content from settings
    const settings = Storage.getSettings();
    const kvkkContent = settings.kvkkText || getDefaultKvkkText();

    body.innerHTML = kvkkContent;
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeKvkkModal() {
    const modal = document.getElementById('kvkkModal');
    modal.classList.remove('active');
    document.body.style.overflow = '';
}

function getDefaultKvkkText() {
    return `
        <h3>Veri Sorumlusu</h3>
        <p>SoftMax Yazılım A.Ş. ("Şirket") olarak kişisel verilerinizin güvenliği hususuna azami hassasiyet göstermekteyiz.</p>
        
        <h3>Kişisel Verilerin İşlenme Amacı</h3>
        <p>Kişisel verileriniz; hizmetlerimizden faydalanabilmeniz, tarafınıza özel hizmet sunulabilmesi, iletişim faaliyetleri ve müşteri ilişkileri yönetimi kapsamında işlenmektedir.</p>
        
        <h3>Kişisel Verilerin Aktarılması</h3>
        <p>Kişisel verileriniz, hizmetin ifası için gerekli olduğu durumlarda iş ortaklarımızla ve yasal yükümlülükler kapsamında yetkili kamu kurum ve kuruluşlarıyla paylaşılabilmektedir.</p>
        
        <h3>Kişisel Veri Toplamanın Yöntemi ve Hukuki Sebebi</h3>
        <p>Kişisel verileriniz, web sitemiz ve diğer kanallar aracılığıyla elektronik ortamda toplanmaktadır.</p>
        
        <h3>Haklarınız</h3>
        <p>KVKK'nın 11. maddesi uyarınca; kişisel verilerinizin işlenip işlenmediğini öğrenme, işlenmişse buna ilişkin bilgi talep etme, işlenme amacını öğrenme ve amacına uygun kullanılıp kullanılmadığını öğrenme haklarına sahipsiniz.</p>
    `;
}

// Export KVKK functions
window.openKvkkModal = openKvkkModal;
window.closeKvkkModal = closeKvkkModal;

// Add spinner and KVKK modal styles
document.head.insertAdjacentHTML('beforeend', `
    <style>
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
        
        /* KVKK Modal Styles */
        .kvkk-modal {
            display: none;
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            z-index: 10000;
        }
        .kvkk-modal.active { display: flex; align-items: center; justify-content: center; }
        .kvkk-modal-overlay {
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.8);
        }
        .kvkk-modal-content {
            position: relative;
            background: var(--color-surface);
            border: 1px solid var(--glass-border);
            border-radius: 16px;
            max-width: 700px;
            width: 90%;
            max-height: 80vh;
            display: flex;
            flex-direction: column;
        }
        .kvkk-modal-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 20px 24px;
            border-bottom: 1px solid var(--glass-border);
        }
        .kvkk-modal-header h2 {
            font-size: 1.25rem;
            margin: 0;
        }
        .kvkk-modal-close {
            background: none;
            border: none;
            color: var(--color-text-secondary);
            font-size: 28px;
            cursor: pointer;
            line-height: 1;
        }
        .kvkk-modal-body {
            padding: 24px;
            overflow-y: auto;
            flex: 1;
        }
        .kvkk-modal-body h3 {
            font-size: 1rem;
            margin: 16px 0 8px;
            color: var(--color-primary);
        }
        .kvkk-modal-body h3:first-child { margin-top: 0; }
        .kvkk-modal-body p {
            color: var(--color-text-secondary);
            font-size: 14px;
            line-height: 1.6;
            margin: 0 0 12px;
        }
        .kvkk-modal-footer {
            padding: 16px 24px;
            border-top: 1px solid var(--glass-border);
            text-align: right;
        }
    </style>
`);
