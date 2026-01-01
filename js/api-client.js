/**
 * SoftMax - API Client
 * Frontend HTTP client for backend API communication
 */

const ApiClient = {
    // Base URL - Bu URL'i deployment sırasında güncellemelisiniz
    baseURL: window.location.origin.includes('localhost')
        ? 'http://localhost:3000/api'
        : '/api', // Production'da relative path kullan

    token: null,

    /**
     * Initialize - Load token from localStorage
     */
    init() {
        this.token = localStorage.getItem('auth_token');
    },

    /**
     * Set authentication token
     */
    setToken(token) {
        this.token = token;
        if (token) {
            localStorage.setItem('auth_token', token);
        } else {
            localStorage.removeItem('auth_token');
        }
    },

    /**
     * Get authentication token
     */
    getToken() {
        return this.token || localStorage.getItem('auth_token');
    },

    /**
     * Get headers with authentication
     */
    getHeaders(includeAuth = true) {
        const headers = {
            'Content-Type': 'application/json'
        };

        if (includeAuth && this.getToken()) {
            headers['Authorization'] = `Bearer ${this.getToken()}`;
        }

        return headers;
    },

    /**
     * Make HTTP request
     */
    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const config = {
            method: options.method || 'GET',
            headers: this.getHeaders(options.auth !== false),
            ...options
        };

        if (options.body) {
            config.body = JSON.stringify(options.body);
        }

        try {
            const response = await fetch(url, config);
            const data = await response.json();

            if (!response.ok) {
                // Token expired or invalid
                if (response.status === 401 || response.status === 403) {
                    this.setToken(null);
                    if (window.location.pathname.includes('/admin/')) {
                        window.location.href = '/admin/index.html';
                    }
                }
                throw new Error(data.message || 'API isteği başarısız');
            }

            return data;
        } catch (error) {
            console.error('API Request Error:', error);
            throw error;
        }
    },

    /**
     * GET request
     */
    async get(endpoint, options = {}) {
        return this.request(endpoint, { ...options, method: 'GET' });
    },

    /**
     * POST request
     */
    async post(endpoint, body, options = {}) {
        return this.request(endpoint, { ...options, method: 'POST', body });
    },

    /**
     * PUT request
     */
    async put(endpoint, body, options = {}) {
        return this.request(endpoint, { ...options, method: 'PUT', body });
    },

    /**
     * DELETE request
     */
    async delete(endpoint, options = {}) {
        return this.request(endpoint, { ...options, method: 'DELETE' });
    },

    // ==================== AUTH API ====================

    async login(username, password) {
        const response = await this.post('/auth/login', { username, password }, { auth: false });
        if (response.success && response.token) {
            this.setToken(response.token);
        }
        return response;
    },

    logout() {
        this.setToken(null);
        sessionStorage.removeItem('softmax_session');
    },

    // ==================== PLANS API ====================

    async getPlans() {
        return this.get('/plans', { auth: false });
    },

    async createPlan(plan) {
        return this.post('/plans', plan);
    },

    async updatePlan(id, plan) {
        return this.put(`/plans/${id}`, plan);
    },

    async deletePlan(id) {
        return this.delete(`/plans/${id}`);
    },

    // ==================== DEMOS API ====================

    async getDemos() {
        return this.get('/demos');
    },

    async createDemo(demo) {
        return this.post('/demos', demo, { auth: false });
    },

    async updateDemoStatus(id, status) {
        return this.put(`/demos/${id}`, { status });
    },

    async deleteDemo(id) {
        return this.delete(`/demos/${id}`);
    },

    // ==================== CUSTOMERS API ====================

    async getCustomers() {
        return this.get('/customers');
    },

    async createCustomer(customer) {
        return this.post('/customers', customer);
    },

    async updateCustomerStatus(id, status) {
        return this.put(`/customers/${id}`, { status });
    },

    // ==================== FAQs API ====================

    async getFAQs() {
        return this.get('/faqs', { auth: false });
    },

    async createFAQ(faq) {
        return this.post('/faqs', faq);
    },

    async updateFAQ(id, faq) {
        return this.put(`/faqs/${id}`, faq);
    },

    async deleteFAQ(id) {
        return this.delete(`/faqs/${id}`);
    },

    // ==================== TESTIMONIALS API ====================

    async getTestimonials() {
        return this.get('/testimonials', { auth: false });
    },

    async createTestimonial(testimonial) {
        return this.post('/testimonials', testimonial);
    },

    async updateTestimonial(id, testimonial) {
        return this.put(`/testimonials/${id}`, testimonial);
    },

    async deleteTestimonial(id) {
        return this.delete(`/testimonials/${id}`);
    },

    // ==================== REFERENCES API ====================

    async getReferences() {
        return this.get('/references', { auth: false });
    },

    async createReference(reference) {
        return this.post('/references', reference);
    },

    async updateReference(id, reference) {
        return this.put(`/references/${id}`, reference);
    },

    async deleteReference(id) {
        return this.delete(`/references/${id}`);
    },

    // ==================== COMPARISON API ====================

    async getComparison() {
        return this.get('/comparison', { auth: false });
    },

    async createComparisonFeature(feature) {
        return this.post('/comparison', feature);
    },

    async updateComparisonFeature(id, feature) {
        return this.put(`/comparison/${id}`, feature);
    },

    async deleteComparisonFeature(id) {
        return this.delete(`/comparison/${id}`);
    },

    // ==================== SETTINGS API ====================

    async getSettings() {
        return this.get('/settings', { auth: false });
    },

    async saveSettings(settings) {
        return this.post('/settings', settings);
    },

    // ==================== STATS API ====================

    async getStats() {
        return this.get('/stats');
    }
};

// Initialize on load
ApiClient.init();

// Export for use in other scripts
window.ApiClient = ApiClient;
