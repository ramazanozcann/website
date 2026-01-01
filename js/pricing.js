/**
 * SoftMax - Pricing Page JavaScript
 */

// State
let isYearly = false;
let selectedPlan = null;

// DOM Elements
const pricingGrid = document.getElementById('pricingGrid');
const billingToggle = document.getElementById('billingToggle');
const paymentModal = document.getElementById('paymentModal');
const paymentForm = document.getElementById('paymentForm');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    renderPlans();
    renderComparisonTable();
    setupBillingToggle();
    setupPaymentForm();
    setupCardFormatting();
});

// Render Comparison Table
function renderComparisonTable() {
    const plans = Storage.getPlans().sort((a, b) => a.order - b.order);
    const features = Storage.getComparison().sort((a, b) => a.order - b.order);

    if (!plans.length || !features.length) return;

    const headerEl = document.getElementById('comparisonHeader');
    const bodyEl = document.getElementById('comparisonBody');

    if (!headerEl || !bodyEl) return;

    // Find the featured plan
    const featuredPlan = plans.find(p => p.featured);

    // Render header
    headerEl.innerHTML = `
        <tr>
            <th>Özellikler</th>
            ${plans.map(plan => `
                <th class="${plan.featured ? 'featured' : ''}">${plan.name}</th>
            `).join('')}
        </tr>
    `;

    // Render body
    bodyEl.innerHTML = features.map(feature => `
        <tr>
            <td>${feature.name}</td>
            ${plans.map(plan => {
        const value = feature.values[plan.id];
        let displayValue;

        if (value === true) {
            displayValue = '<span class="check-yes">✓</span>';
        } else if (value === false) {
            displayValue = '<span class="check-no">✕</span>';
        } else {
            displayValue = value || '-';
        }

        return `<td class="${plan.featured ? 'featured' : ''}">${displayValue}</td>`;
    }).join('')}
        </tr>
    `).join('');
}

// Render Plans
function renderPlans() {
    const plans = Storage.getPlans().sort((a, b) => a.order - b.order);

    pricingGrid.innerHTML = plans.map(plan => `
        <div class="card pricing-card ${plan.featured ? 'card-featured' : ''}">
            <div class="pricing-name">${plan.name}</div>
            <div class="pricing-price">
                <span class="pricing-price-currency">₺</span>
                <span class="price-value">${isYearly ? plan.yearlyPrice : plan.price}</span>
                <span class="pricing-price-period">/${isYearly ? 'yıl' : 'ay'}</span>
            </div>
            <p class="pricing-description">${plan.description}</p>
            <ul class="pricing-features">
                ${plan.features.map(feature => `
                    <li class="pricing-feature">
                        <span class="pricing-feature-icon">✓</span>
                        <span>${feature}</span>
                    </li>
                `).join('')}
            </ul>
            <button class="btn ${plan.featured ? 'btn-primary' : 'btn-outline'} pricing-cta" 
                    onclick="selectPlan(${plan.id})">
                Planı Seç
            </button>
        </div>
    `).join('');
}

// Billing Toggle
function setupBillingToggle() {
    const monthlyOption = document.querySelector('[data-period="monthly"]');
    const yearlyOption = document.querySelector('[data-period="yearly"]');

    billingToggle.addEventListener('change', (e) => {
        isYearly = e.target.checked;

        if (isYearly) {
            monthlyOption.classList.remove('active');
            yearlyOption.classList.add('active');
        } else {
            monthlyOption.classList.add('active');
            yearlyOption.classList.remove('active');
        }

        // Animate price change
        document.querySelectorAll('.price-value').forEach(el => {
            el.style.transform = 'scale(0.8)';
            el.style.opacity = '0';
            setTimeout(() => {
                renderPlans();
                el.style.transform = 'scale(1)';
                el.style.opacity = '1';
            }, 150);
        });

        renderPlans();
    });

    // Set initial state
    monthlyOption.classList.add('active');
}

// Select Plan
function selectPlan(planId) {
    selectedPlan = Storage.getPlanById(planId);
    if (selectedPlan) {
        openPaymentModal();
    }
}

// Payment Modal
function openPaymentModal() {
    const planInfo = document.getElementById('selectedPlanInfo');
    const price = isYearly ? selectedPlan.yearlyPrice : selectedPlan.price;
    const period = isYearly ? 'yıl' : 'ay';

    planInfo.innerHTML = `
        <div class="plan-name">${selectedPlan.name} Plan</div>
        <div class="plan-price">₺${price.toLocaleString('tr-TR')} / ${period}</div>
    `;

    document.getElementById('payButtonText').textContent =
        `₺${price.toLocaleString('tr-TR')} Öde`;

    paymentModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closePaymentModal() {
    paymentModal.classList.remove('active');
    document.body.style.overflow = '';
    paymentForm.reset();
}

// Payment Form
function setupPaymentForm() {
    paymentForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const email = document.getElementById('paymentEmail').value;
        const cardName = document.getElementById('cardName').value;

        // Simulate payment processing
        const submitBtn = paymentForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<span class="spinner"></span> İşleniyor...';
        submitBtn.disabled = true;

        setTimeout(() => {
            // Add customer
            Storage.addCustomer({
                name: cardName,
                email: email,
                planId: selectedPlan.id,
                planName: selectedPlan.name,
                planPrice: isYearly ? selectedPlan.yearlyPrice : selectedPlan.price,
                billingPeriod: isYearly ? 'yearly' : 'monthly'
            });

            closePaymentModal();
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;

            // Show success
            SoftMax.showNotification('Ödeme başarıyla tamamlandı! Hoş geldiniz.', 'success');
        }, 2000);
    });
}

// Card Number Formatting
function setupCardFormatting() {
    const cardNumber = document.getElementById('cardNumber');
    const cardExpiry = document.getElementById('cardExpiry');
    const cardCvv = document.getElementById('cardCvv');

    if (cardNumber) {
        cardNumber.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            value = value.replace(/(\d{4})(?=\d)/g, '$1 ');
            e.target.value = value.substring(0, 19);
        });
    }

    if (cardExpiry) {
        cardExpiry.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length >= 2) {
                value = value.substring(0, 2) + '/' + value.substring(2);
            }
            e.target.value = value.substring(0, 5);
        });
    }

    if (cardCvv) {
        cardCvv.addEventListener('input', (e) => {
            e.target.value = e.target.value.replace(/\D/g, '').substring(0, 4);
        });
    }
}

// Add spinner styles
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
        }
        @keyframes spin {
            to { transform: rotate(360deg); }
        }
    </style>
`);
