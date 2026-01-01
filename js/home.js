/**
 * SoftMax - Home Page JavaScript
 * Loads dynamic content for the homepage
 */

document.addEventListener('DOMContentLoaded', () => {
    Storage.init();
    renderHomepageContent();
    renderTestimonials();
    renderReferences();
});

// Render Homepage Content
function renderHomepageContent() {
    const homepage = Storage.getHomepageSettings();

    // Hero Badge
    if (homepage.heroBadge) {
        document.getElementById('heroBadgeText').textContent = homepage.heroBadge;
    } else {
        document.getElementById('heroBadgeContainer').style.display = 'none';
    }

    // Hero Title
    if (homepage.heroTitle) {
        document.getElementById('heroTitle').innerHTML = homepage.heroTitle;
    }

    // Hero Description
    if (homepage.heroDescription) {
        document.getElementById('heroDescription').textContent = homepage.heroDescription;
    }

    // Primary Button
    const btnPrimary = document.getElementById('heroBtnPrimary');
    const btnPrimaryText = document.getElementById('heroBtnPrimaryText');
    if (homepage.heroBtnPrimaryText) {
        btnPrimaryText.textContent = homepage.heroBtnPrimaryText;
        btnPrimary.href = homepage.heroBtnPrimaryLink || '#';
    } else {
        btnPrimary.style.display = 'none';
    }

    // Secondary Button
    const btnSecondary = document.getElementById('heroBtnSecondary');
    const btnSecondaryText = document.getElementById('heroBtnSecondaryText');
    if (homepage.heroBtnSecondaryText) {
        btnSecondaryText.textContent = homepage.heroBtnSecondaryText;
        btnSecondary.href = homepage.heroBtnSecondaryLink || '#';
    } else {
        btnSecondary.style.display = 'none';
    }
}

// Render Testimonials
function renderTestimonials() {
    const container = document.getElementById('testimonialsGrid');
    if (!container) return;

    const testimonials = Storage.getTestimonials().sort((a, b) => a.order - b.order);

    if (!testimonials.length) {
        container.innerHTML = '<p style="text-align: center; color: var(--color-text-muted);">Henüz müşteri yorumu eklenmemiş.</p>';
        return;
    }

    container.innerHTML = testimonials.map(t => {
        // Get initials from name
        const initials = t.name.split(' ').map(n => n[0]).join('').toUpperCase();

        return `
            <div class="card testimonial-card">
                <p class="testimonial-content">"${t.content}"</p>
                <div class="testimonial-author">
                    <div class="testimonial-avatar">${initials}</div>
                    <div class="testimonial-info">
                        <h4>${t.name}</h4>
                        <p>${t.title}, ${t.company}</p>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// Render References
function renderReferences() {
    const container = document.getElementById('referencesGrid');
    if (!container) return;

    const references = Storage.getReferences().sort((a, b) => a.order - b.order);

    if (!references.length) {
        container.innerHTML = '<p style="text-align: center; color: var(--color-text-muted); grid-column: 1/-1;">Henüz referans eklenmemiş.</p>';
        return;
    }

    container.innerHTML = references.map(r => {
        // Get initials for fallback
        const initials = r.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();

        const logoContent = r.logo
            ? `<img src="${r.logo}" alt="${r.name}" class="reference-logo-img">`
            : `<div class="reference-logo-text">${initials}</div>`;

        const wrapper = r.website
            ? `<a href="${r.website}" target="_blank" rel="noopener" class="reference-card">`
            : `<div class="reference-card">`;
        const wrapperEnd = r.website ? '</a>' : '</div>';

        return `
            ${wrapper}
                <div class="reference-logo">
                    ${logoContent}
                </div>
                <div class="reference-name">${r.name}</div>
            ${wrapperEnd}
        `;
    }).join('');
}
