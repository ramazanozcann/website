/**
 * SoftMax - Storage Module (API + LocalStorage Hybrid)
 * API-first with LocalStorage fallback for offline support
 */

const Storage = {
    // Configuration - API kullanımını dinamik olarak aç/kapat
    USE_API: true, // false yaparsanız sadece LocalStorage kullanır
    USE_LOCALSTORAGE_FALLBACK: true, // API hatalarında LocalStorage kullanılsın mı?

    // Keys
    PLANS_KEY: 'softmax_plans',
    DEMOS_KEY: 'softmax_demos',
    CUSTOMERS_KEY: 'softmax_customers',
    ADMIN_KEY: 'softmax_admin',
    SETTINGS_KEY: 'softmax_settings',
    COMPARISON_KEY: 'softmax_comparison',
    TESTIMONIALS_KEY: 'softmax_testimonials',
    REFERENCES_KEY: 'softmax_references',
    HOMEPAGE_KEY: 'softmax_homepage',
    WHATSAPP_KEY: 'softmax_whatsapp',
    COOKIE_KEY: 'softmax_cookie',
    PROMO_KEY: 'softmax_promo',
    FAQ_KEY: 'softmax_faq',

    // Default Settings (API'den gelmezse kullanılır)
    defaultCookieSettings: {
        enabled: true,
        text: 'Bu internet sitesinde, kullanıcı deneyimini geliştirmek ve internet sitesinin verimli çalışmasını sağlamak amacıyla çerezler kullanılmaktadır.',
        policyLink: '#',
        buttonText: 'Kabul Et'
    },

    defaultPromoSettings: {
        enabled: true,
        text: "%70'e Varan İndirim! Şubat 2026 Ödeme Fırsatı + E-İhracat & Sınırsız Pazaryeri Hediye!",
        endDate: new Date(new Date().getTime() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    },

    defaultHomepage: {
        heroBadge: 'Yeni v2.0 Yayında',
        heroTitle: 'İşinizi <span class="text-gradient">Geleceğe</span> Taşıyın',
        heroDescription: 'Modern, güvenli ve ölçeklenebilir yazılım çözümlerimizle işletmenizi dijital dönüşüme hazırlayın.',
        heroBtnPrimaryText: 'Hemen Başla',
        heroBtnPrimaryLink: 'pricing.html',
        heroBtnSecondaryText: 'Demo İzle',
        heroBtnSecondaryLink: 'demo.html'
    },

    defaultWhatsApp: {
        enabled: true,
        phone: '905550000000',
        message: 'Merhaba, bilgi almak istiyorum.'
    },

    defaultAdmin: {
        username: 'admin',
        password: 'admin123'
    },

    /**
     * Helper: API çağrısı yap, başarısız olursa LocalStorage kullan
     */
    async apiWithFallback(apiCall, localStorageKey, defaultValue = []) {
        if (!this.USE_API) {
            return this.getFromLocalStorage(localStorageKey, defaultValue);
        }

        try {
            if (typeof ApiClient === 'undefined') {
                console.warn('ApiClient bulunamadı, LocalStorage kullanılıyor');
                return this.getFromLocalStorage(localStorageKey, defaultValue);
            }

            const response = await apiCall();

            if (response && response.success) {
                // Cache to LocalStorage
                this.saveToLocalStorage(localStorageKey, response.data);
                return response.data;
            }

            throw new Error('API response unsuccessful');
        } catch (error) {
            console.warn(`API hatası, LocalStorage fallback: ${error.message}`);
            if (this.USE_LOCALSTORAGE_FALLBACK) {
                return this.getFromLocalStorage(localStorageKey, defaultValue);
            }
            throw error;
        }
    },

    /**
     * Helper: LocalStorage'dan oku
     */
    getFromLocalStorage(key, defaultValue = []) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : defaultValue;
        } catch (e) {
            console.error(`LocalStorage read error for ${key}:`, e);
            return defaultValue;
        }
    },

    /**
     * Helper: LocalStorage'a yaz
     */
    saveToLocalStorage(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
        } catch (e) {
            console.error(`LocalStorage write error for ${key}:`, e);
        }
    },

    // ==================== PLANS ====================

    async getPlans() {
        return this.apiWithFallback(
            () => window.ApiClient?.getPlans(),
            this.PLANS_KEY,
            []
        );
    },

    async addPlan(plan) {
        if (this.USE_API && typeof ApiClient !== 'undefined') {
            try {
                const response = await ApiClient.createPlan(plan);
                if (response.success) {
                    // Refresh local cache
                    await this.getPlans();
                    return response.data;
                }
            } catch (error) {
                console.error('API add plan error:', error);
            }
        }

        // LocalStorage fallback
        const plans = this.getFromLocalStorage(this.PLANS_KEY, []);
        const maxId = plans.reduce((max, p) => Math.max(max, p.id || 0), 0);
        plan.id = maxId + 1;
        plan.order = plans.length + 1;
        plans.push(plan);
        this.saveToLocalStorage(this.PLANS_KEY, plans);
        return plan;
    },

    async updatePlan(id, updatedPlan) {
        if (this.USE_API && typeof ApiClient !== 'undefined') {
            try {
                const response = await ApiClient.updatePlan(id, updatedPlan);
                if (response.success) {
                    await this.getPlans();
                    return updatedPlan;
                }
            } catch (error) {
                console.error('API update plan error:', error);
            }
        }

        // LocalStorage fallback
        const plans = this.getFromLocalStorage(this.PLANS_KEY, []);
        const index = plans.findIndex(p => p.id === parseInt(id));
        if (index !== -1) {
            plans[index] = { ...plans[index], ...updatedPlan };
            this.saveToLocalStorage(this.PLANS_KEY, plans);
            return plans[index];
        }
        return null;
    },

    async deletePlan(id) {
        if (this.USE_API && typeof ApiClient !== 'undefined') {
            try {
                await ApiClient.deletePlan(id);
                await this.getPlans();
                return;
            } catch (error) {
                console.error('API delete plan error:', error);
            }
        }

        // LocalStorage fallback
        const plans = this.getFromLocalStorage(this.PLANS_KEY, []);
        const filtered = plans.filter(p => p.id !== parseInt(id));
        this.saveToLocalStorage(this.PLANS_KEY, filtered);
    },

    savePlans(plans) {
        this.saveToLocalStorage(this.PLANS_KEY, plans);
    },

    getPlanById(id) {
        const plans = this.getFromLocalStorage(this.PLANS_KEY, []);
        return plans.find(p => p.id === parseInt(id));
    },

    // ==================== DEMOS ====================

    async getDemos() {
        return this.apiWithFallback(
            () => window.ApiClient?.getDemos(),
            this.DEMOS_KEY,
            []
        );
    },

    async addDemo(demo) {
        if (this.USE_API && typeof ApiClient !== 'undefined') {
            try {
                const response = await ApiClient.createDemo(demo);
                if (response.success) {
                    return response.data;
                }
            } catch (error) {
                console.error('API add demo error:', error);
            }
        }

        // LocalStorage fallback
        const demos = this.getFromLocalStorage(this.DEMOS_KEY, []);
        const maxId = demos.reduce((max, d) => Math.max(max, d.id || 0), 0);
        demo.id = maxId + 1;
        demo.status = 'pending';
        demo.createdAt = new Date().toISOString();
        demos.unshift(demo);
        this.saveToLocalStorage(this.DEMOS_KEY, demos);
        return demo;
    },

    async updateDemoStatus(id, status) {
        if (this.USE_API && typeof ApiClient !== 'undefined') {
            try {
                await ApiClient.updateDemoStatus(id, status);
                await this.getDemos();
                return;
            } catch (error) {
                console.error('API update demo error:', error);
            }
        }

        // LocalStorage fallback
        const demos = this.getFromLocalStorage(this.DEMOS_KEY, []);
        const index = demos.findIndex(d => d.id === parseInt(id));
        if (index !== -1) {
            demos[index].status = status;
            demos[index].updatedAt = new Date().toISOString();
            this.saveToLocalStorage(this.DEMOS_KEY, demos);
        }
    },

    async deleteDemo(id) {
        if (this.USE_API && typeof ApiClient !== 'undefined') {
            try {
                await ApiClient.deleteDemo(id);
                await this.getDemos();
                return;
            } catch (error) {
                console.error('API delete demo error:', error);
            }
        }

        // LocalStorage fallback
        const demos = this.getFromLocalStorage(this.DEMOS_KEY, []);
        const filtered = demos.filter(d => d.id !== parseInt(id));
        this.saveToLocalStorage(this.DEMOS_KEY, filtered);
    },

    saveDemos(demos) {
        this.saveToLocalStorage(this.DEMOS_KEY, demos);
    },

    // ==================== CUSTOMERS ====================

    async getCustomers() {
        return this.apiWithFallback(
            () => window.ApiClient?.getCustomers(),
            this.CUSTOMERS_KEY,
            []
        );
    },

    async addCustomer(customer) {
        if (this.USE_API && typeof ApiClient !== 'undefined') {
            try {
                const response = await ApiClient.createCustomer(customer);
                if (response.success) {
                    return response.data;
                }
            } catch (error) {
                console.error('API add customer error:', error);
            }
        }

        // LocalStorage fallback
        const customers = this.getFromLocalStorage(this.CUSTOMERS_KEY, []);
        const maxId = customers.reduce((max, c) => Math.max(max, c.id || 0), 0);
        customer.id = maxId + 1;
        customer.createdAt = new Date().toISOString();
        customer.status = 'active';
        customers.unshift(customer);
        this.saveToLocalStorage(this.CUSTOMERS_KEY, customers);
        return customer;
    },

    async updateCustomerStatus(id, status) {
        if (this.USE_API && typeof ApiClient !== 'undefined') {
            try {
                await ApiClient.updateCustomerStatus(id, status);
                await this.getCustomers();
                return;
            } catch (error) {
                console.error('API update customer error:', error);
            }
        }

        // LocalStorage fallback
        const customers = this.getFromLocalStorage(this.CUSTOMERS_KEY, []);
        const index = customers.findIndex(c => c.id === parseInt(id));
        if (index !== -1) {
            customers[index].status = status;
            this.saveToLocalStorage(this.CUSTOMERS_KEY, customers);
        }
    },

    saveCustomers(customers) {
        this.saveToLocalStorage(this.CUSTOMERS_KEY, customers);
    },

    // ==================== FAQs ====================

    async getFAQs() {
        return this.apiWithFallback(
            () => window.ApiClient?.getFAQs(),
            this.FAQ_KEY,
            []
        );
    },

    async addFAQ(faq) {
        if (this.USE_API && typeof ApiClient !== 'undefined') {
            try {
                const response = await ApiClient.createFAQ(faq);
                if (response.success) {
                    await this.getFAQs();
                    return response.data;
                }
            } catch (error) {
                console.error('API add FAQ error:', error);
            }
        }

        // LocalStorage fallback
        const faqs = this.getFromLocalStorage(this.FAQ_KEY, []);
        const maxId = faqs.reduce((max, f) => Math.max(max, f.id || 0), 0);
        faq.id = maxId + 1;
        faq.order = faqs.length + 1;
        faqs.push(faq);
        this.saveToLocalStorage(this.FAQ_KEY, faqs);
        return faq;
    },

    async updateFAQ(id, updatedFAQ) {
        if (this.USE_API && typeof ApiClient !== 'undefined') {
            try {
                await ApiClient.updateFAQ(id, updatedFAQ);
                await this.getFAQs();
                return;
            } catch (error) {
                console.error('API update FAQ error:', error);
            }
        }

        // LocalStorage fallback
        const faqs = this.getFromLocalStorage(this.FAQ_KEY, []);
        const index = faqs.findIndex(f => f.id === parseInt(id));
        if (index !== -1) {
            faqs[index] = { ...faqs[index], ...updatedFAQ };
            this.saveToLocalStorage(this.FAQ_KEY, faqs);
        }
    },

    async deleteFAQ(id) {
        if (this.USE_API && typeof ApiClient !== 'undefined') {
            try {
                await ApiClient.deleteFAQ(id);
                await this.getFAQs();
                return;
            } catch (error) {
                console.error('API delete FAQ error:', error);
            }
        }

        // LocalStorage fallback
        const faqs = this.getFromLocalStorage(this.FAQ_KEY, []);
        const filtered = faqs.filter(f => f.id !== parseInt(id));
        this.saveToLocalStorage(this.FAQ_KEY, filtered);
    },

    saveFAQs(faqs) {
        this.saveToLocalStorage(this.FAQ_KEY, faqs);
    },

    // ==================== TESTIMONIALS ====================

    async getTestimonials() {
        return this.apiWithFallback(
            () => window.ApiClient?.getTestimonials(),
            this.TESTIMONIALS_KEY,
            []
        );
    },

    async addTestimonial(testimonial) {
        if (this.USE_API && typeof ApiClient !== 'undefined') {
            try {
                const response = await ApiClient.createTestimonial(testimonial);
                if (response.success) {
                    await this.getTestimonials();
                    return response.data;
                }
            } catch (error) {
                console.error('API add testimonial error:', error);
            }
        }

        // LocalStorage fallback
        const testimonials = this.getFromLocalStorage(this.TESTIMONIALS_KEY, []);
        const maxId = testimonials.reduce((max, t) => Math.max(max, t.id || 0), 0);
        testimonial.id = maxId + 1;
        testimonial.order = testimonials.length + 1;
        testimonials.push(testimonial);
        this.saveToLocalStorage(this.TESTIMONIALS_KEY, testimonials);
        return testimonial;
    },

    async updateTestimonial(id, updatedTestimonial) {
        if (this.USE_API && typeof ApiClient !== 'undefined') {
            try {
                await ApiClient.updateTestimonial(id, updatedTestimonial);
                await this.getTestimonials();
                return;
            } catch (error) {
                console.error('API update testimonial error:', error);
            }
        }

        // LocalStorage fallback
        const testimonials = this.getFromLocalStorage(this.TESTIMONIALS_KEY, []);
        const index = testimonials.findIndex(t => t.id === parseInt(id));
        if (index !== -1) {
            testimonials[index] = { ...testimonials[index], ...updatedTestimonial };
            this.saveToLocalStorage(this.TESTIMONIALS_KEY, testimonials);
        }
    },

    async deleteTestimonial(id) {
        if (this.USE_API && typeof ApiClient !== 'undefined') {
            try {
                await ApiClient.deleteTestimonial(id);
                await this.getTestimonials();
                return;
            } catch (error) {
                console.error('API delete testimonial error:', error);
            }
        }

        // LocalStorage fallback
        const testimonials = this.getFromLocalStorage(this.TESTIMONIALS_KEY, []);
        const filtered = testimonials.filter(t => t.id !== parseInt(id));
        this.saveToLocalStorage(this.TESTIMONIALS_KEY, filtered);
    },

    saveTestimonials(testimonials) {
        this.saveToLocalStorage(this.TESTIMONIALS_KEY, testimonials);
    },

    // ==================== REFERENCES ====================

    async getReferences() {
        return this.apiWithFallback(
            () => window.ApiClient?.getReferences(),
            this.REFERENCES_KEY,
            []
        );
    },

    async addReference(reference) {
        if (this.USE_API && typeof ApiClient !== 'undefined') {
            try {
                const response = await ApiClient.createReference(reference);
                if (response.success) {
                    await this.getReferences();
                    return response.data;
                }
            } catch (error) {
                console.error('API add reference error:', error);
            }
        }

        // LocalStorage fallback
        const references = this.getFromLocalStorage(this.REFERENCES_KEY, []);
        const maxId = references.reduce((max, r) => Math.max(max, r.id || 0), 0);
        reference.id = maxId + 1;
        reference.order = references.length + 1;
        references.push(reference);
        this.saveToLocalStorage(this.REFERENCES_KEY, references);
        return reference;
    },

    async updateReference(id, updatedReference) {
        if (this.USE_API && typeof ApiClient !== 'undefined') {
            try {
                await ApiClient.updateReference(id, updatedReference);
                await this.getReferences();
                return;
            } catch (error) {
                console.error('API update reference error:', error);
            }
        }

        // LocalStorage fallback
        const references = this.getFromLocalStorage(this.REFERENCES_KEY, []);
        const index = references.findIndex(r => r.id === parseInt(id));
        if (index !== -1) {
            references[index] = { ...references[index], ...updatedReference };
            this.saveToLocalStorage(this.REFERENCES_KEY, references);
        }
    },

    async deleteReference(id) {
        if (this.USE_API && typeof ApiClient !== 'undefined') {
            try {
                await ApiClient.deleteReference(id);
                await this.getReferences();
                return;
            } catch (error) {
                console.error('API delete reference error:', error);
            }
        }

        // LocalStorage fallback
        const references = this.getFromLocalStorage(this.REFERENCES_KEY, []);
        const filtered = references.filter(r => r.id !== parseInt(id));
        this.saveToLocalStorage(this.REFERENCES_KEY, filtered);
    },

    saveReferences(references) {
        this.saveToLocalStorage(this.REFERENCES_KEY, references);
    },

    // ==================== COMPARISON ====================

    async getComparison() {
        return this.apiWithFallback(
            () => window.ApiClient?.getComparison(),
            this.COMPARISON_KEY,
            []
        );
    },

    async addComparisonFeature(feature) {
        if (this.USE_API && typeof ApiClient !== 'undefined') {
            try {
                const response = await ApiClient.createComparisonFeature(feature);
                if (response.success) {
                    await this.getComparison();
                    return response.data;
                }
            } catch (error) {
                console.error('API add comparison error:', error);
            }
        }

        // LocalStorage fallback
        const features = this.getFromLocalStorage(this.COMPARISON_KEY, []);
        const maxId = features.reduce((max, f) => Math.max(max, f.id || 0), 0);
        feature.id = maxId + 1;
        feature.order = features.length + 1;
        features.push(feature);
        this.saveToLocalStorage(this.COMPARISON_KEY, features);
        return feature;
    },

    async updateComparisonFeature(id, updatedFeature) {
        if (this.USE_API && typeof ApiClient !== 'undefined') {
            try {
                await ApiClient.updateComparisonFeature(id, updatedFeature);
                await this.getComparison();
                return;
            } catch (error) {
                console.error('API update comparison error:', error);
            }
        }

        // LocalStorage fallback
        const features = this.getFromLocalStorage(this.COMPARISON_KEY, []);
        const index = features.findIndex(f => f.id === parseInt(id));
        if (index !== -1) {
            features[index] = { ...features[index], ...updatedFeature };
            this.saveToLocalStorage(this.COMPARISON_KEY, features);
        }
    },

    async deleteComparisonFeature(id) {
        if (this.USE_API && typeof ApiClient !== 'undefined') {
            try {
                await ApiClient.deleteComparisonFeature(id);
                await this.getComparison();
                return;
            } catch (error) {
                console.error('API delete comparison error:', error);
            }
        }

        // LocalStorage fallback
        const features = this.getFromLocalStorage(this.COMPARISON_KEY, []);
        const filtered = features.filter(f => f.id !== parseInt(id));
        this.saveToLocalStorage(this.COMPARISON_KEY, filtered);
    },

    saveComparison(comparison) {
        this.saveToLocalStorage(this.COMPARISON_KEY, comparison);
    },

    // ==================== SETTINGS ====================

    async getSettings() {
        if (this.USE_API && typeof ApiClient !== 'undefined') {
            try {
                const response = await ApiClient.getSettings();
                if (response.success) {
                    this.saveToLocalStorage(this.SETTINGS_KEY, response.data);
                    return response.data;
                }
            } catch (error) {
                console.warn('API settings error, using LocalStorage:', error);
            }
        }

        // LocalStorage fallback
        return this.getFromLocalStorage(this.SETTINGS_KEY, this.getDefaultSettings());
    },

    getDefaultSettings() {
        return {
            logoIcon: 'S',
            logoText: 'SoftMax',
            footerDescription: 'Modern işletmeler için güçlü yazılım çözümleri.',
            footerCopyright: '© 2024 SoftMax. Tüm hakları saklıdır.',
            contactEmail: 'info@softmax.com',
            contactPhone: '+90 (212) 123 45 67',
            contactAddress: 'Levent Mahallesi, İş Kuleleri\\nNo: 123\\n34330 Beşiktaş/İstanbul'
        };
    },

    async saveSettings(settings) {
        if (this.USE_API && typeof ApiClient !== 'undefined') {
            try {
                await ApiClient.saveSettings(settings);
            } catch (error) {
                console.error('API save settings error:', error);
            }
        }

        // Always save to LocalStorage
        this.saveToLocalStorage(this.SETTINGS_KEY, settings);
    },

    // ==================== LOCAL-ONLY SETTINGS ====================
    // These are always stored locally as they're client-specific

    getHomepageSettings() {
        return this.getFromLocalStorage(this.HOMEPAGE_KEY, this.defaultHomepage);
    },

    saveHomepageSettings(settings) {
        this.saveToLocalStorage(this.HOMEPAGE_KEY, settings);
    },

    getWhatsAppSettings() {
        return this.getFromLocalStorage(this.WHATSAPP_KEY, this.defaultWhatsApp);
    },

    saveWhatsAppSettings(settings) {
        this.saveToLocalStorage(this.WHATSAPP_KEY, settings);
    },

    getCookieSettings() {
        return this.getFromLocalStorage(this.COOKIE_KEY, this.defaultCookieSettings);
    },

    saveCookieSettings(settings) {
        this.saveToLocalStorage(this.COOKIE_KEY, settings);
    },

    getPromoSettings() {
        return this.getFromLocalStorage(this.PROMO_KEY, this.defaultPromoSettings);
    },

    savePromoSettings(settings) {
        this.saveToLocalStorage(this.PROMO_KEY, settings);
    },

    // ==================== ADMIN & AUTH ====================

    getAdmin() {
        return this.getFromLocalStorage(this.ADMIN_KEY, this.defaultAdmin);
    },

    async validateAdmin(username, password) {
        // Try API first
        if (this.USE_API && typeof ApiClient !== 'undefined') {
            try {
                const response = await ApiClient.login(username, password);
                if (response.success) {
                    return true;
                }
            } catch (error) {
                console.warn('API login failed, trying LocalStorage');
            }
        }

        // LocalStorage fallback
        const admin = this.getAdmin();
        return admin && admin.username === username && admin.password === password;
    },

    setSession(value) {
        sessionStorage.setItem('softmax_session', value ? 'true' : 'false');
    },

    isLoggedIn() {
        // Check for API token first
        if (typeof ApiClient !== 'undefined' && ApiClient.getToken()) {
            return true;
        }
        // Fallback to session storage
        return sessionStorage.getItem('softmax_session') === 'true';
    },

    logout() {
        if (typeof ApiClient !== 'undefined') {
            ApiClient.logout();
        }
        sessionStorage.removeItem('softmax_session');
    },

    // ==================== STATISTICS ====================

    async getStats() {
        if (this.USE_API && typeof ApiClient !== 'undefined') {
            try {
                const response = await ApiClient.getStats();
                if (response.success) {
                    return response.data;
                }
            } catch (error) {
                console.warn('API stats error, calculating from LocalStorage');
            }
        }

        // LocalStorage fallback
        const plans = this.getFromLocalStorage(this.PLANS_KEY, []);
        const demos = this.getFromLocalStorage(this.DEMOS_KEY, []);
        const customers = this.getFromLocalStorage(this.CUSTOMERS_KEY, []);

        return {
            totalPlans: plans.length,
            totalDemos: demos.length,
            pendingDemos: demos.filter(d => d.status === 'pending').length,
            approvedDemos: demos.filter(d => d.status === 'approved').length,
            totalCustomers: customers.length,
            activeCustomers: customers.filter(c => c.status === 'active').length,
            totalRevenue: customers.reduce((sum, c) => sum + (c.planPrice || c.plan_price || 0), 0)
        };
    },

    // ==================== INITIALIZATION ====================

    init() {
        // Only initialize defaults if LocalStorage is empty
        if (!this.getFromLocalStorage(this.PLANS_KEY, null)) {
            console.log('LocalStorage boş, varsayılan veriler yükleniyor...');
        }
    }
};

// Initialize
Storage.init();

// Export
window.Storage = Storage;
