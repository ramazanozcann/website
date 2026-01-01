/**
 * SoftMax - API Routes
 * RESTful API endpoints for all resources
 */

const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/database');
const config = require('../config/config');
const authMiddleware = require('../middleware/auth');

// ==================== AUTH ROUTES ====================

/**
 * POST /api/auth/login
 * Admin login
 */
router.post('/auth/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({
                success: false,
                message: 'Kullanıcı adı ve şifre gerekli.'
            });
        }

        // Get admin user
        const users = await db.query(
            'SELECT * FROM admin_users WHERE username = ?',
            [username]
        );

        if (users.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Kullanıcı adı veya şifre hatalı.'
            });
        }

        const user = users[0];

        // Compare password
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Kullanıcı adı veya şifre hatalı.'
            });
        }

        // Generate JWT
        const token = jwt.sign(
            { id: user.id, username: user.username },
            config.jwt.secret,
            { expiresIn: config.jwt.expiresIn }
        );

        res.json({
            success: true,
            message: 'Giriş başarılı.',
            token,
            user: { id: user.id, username: user.username }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Giriş sırasında hata oluştu.'
        });
    }
});

// ==================== PLANS ROUTES ====================

/**
 * GET /api/plans
 * Get all plans
 */
router.get('/plans', async (req, res) => {
    try {
        const plans = await db.query(
            'SELECT * FROM plans ORDER BY order_index ASC'
        );

        // Parse JSON features
        const parsedPlans = plans.map(plan => ({
            ...plan,
            features: JSON.parse(plan.features || '[]'),
            featured: Boolean(plan.featured)
        }));

        res.json({ success: true, data: parsedPlans });
    } catch (error) {
        console.error('Get plans error:', error);
        res.status(500).json({ success: false, message: 'Planlar alınamadı.' });
    }
});

/**
 * POST /api/plans
 * Create a new plan
 */
router.post('/plans', authMiddleware, async (req, res) => {
    try {
        const { name, price, yearlyPrice, description, features, featured } = req.body;

        const result = await db.query(
            `INSERT INTO plans (name, price, yearly_price, description, features, featured, order_index) 
             VALUES (?, ?, ?, ?, ?, ?, (SELECT COALESCE(MAX(order_index), 0) + 1 FROM plans p))`,
            [name, price, yearlyPrice, description, JSON.stringify(features), featured ? 1 : 0]
        );

        res.json({
            success: true,
            message: 'Plan oluşturuldu.',
            data: { id: result.insertId, ...req.body }
        });
    } catch (error) {
        console.error('Create plan error:', error);
        res.status(500).json({ success: false, message: 'Plan oluşturulamadı.' });
    }
});

/**
 * PUT /api/plans/:id
 * Update a plan
 */
router.put('/plans/:id', authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        const { name, price, yearlyPrice, description, features, featured, order_index } = req.body;

        await db.query(
            `UPDATE plans SET name = ?, price = ?, yearly_price = ?, description = ?, 
             features = ?, featured = ?, order_index = ? WHERE id = ?`,
            [name, price, yearlyPrice, description, JSON.stringify(features), featured ? 1 : 0, order_index, id]
        );

        res.json({ success: true, message: 'Plan güncellendi.' });
    } catch (error) {
        console.error('Update plan error:', error);
        res.status(500).json({ success: false, message: 'Plan güncellenemedi.' });
    }
});

/**
 * DELETE /api/plans/:id
 * Delete a plan
 */
router.delete('/plans/:id', authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        await db.query('DELETE FROM plans WHERE id = ?', [id]);
        res.json({ success: true, message: 'Plan silindi.' });
    } catch (error) {
        console.error('Delete plan error:', error);
        res.status(500).json({ success: false, message: 'Plan silinemedi.' });
    }
});

// ==================== DEMOS ROUTES ====================

router.get('/demos', authMiddleware, async (req, res) => {
    try {
        const demos = await db.query('SELECT * FROM demos ORDER BY created_at DESC');
        res.json({ success: true, data: demos });
    } catch (error) {
        console.error('Get demos error:', error);
        res.status(500).json({ success: false, message: 'Demo talepleri alınamadı.' });
    }
});

router.post('/demos', async (req, res) => {
    try {
        const { name, email, phone, company, message } = req.body;

        const result = await db.query(
            'INSERT INTO demos (name, email, phone, company, message) VALUES (?, ?, ?, ?, ?)',
            [name, email, phone, company, message]
        );

        res.json({
            success: true,
            message: 'Demo talebi oluşturuldu.',
            data: { id: result.insertId }
        });
    } catch (error) {
        console.error('Create demo error:', error);
        res.status(500).json({ success: false, message: 'Demo talebi oluşturulamadı.' });
    }
});

router.put('/demos/:id', authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        await db.query('UPDATE demos SET status = ? WHERE id = ?', [status, id]);
        res.json({ success: true, message: 'Demo durumu güncellendi.' });
    } catch (error) {
        console.error('Update demo error:', error);
        res.status(500).json({ success: false, message: 'Demo güncellenemedi.' });
    }
});

router.delete('/demos/:id', authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        await db.query('DELETE FROM demos WHERE id = ?', [id]);
        res.json({ success: true, message: 'Demo silindi.' });
    } catch (error) {
        console.error('Delete demo error:', error);
        res.status(500).json({ success: false, message: 'Demo silinemedi.' });
    }
});

// ==================== CUSTOMERS ROUTES ====================

router.get('/customers', authMiddleware, async (req, res) => {
    try {
        const customers = await db.query('SELECT * FROM customers ORDER BY created_at DESC');
        res.json({ success: true, data: customers });
    } catch (error) {
        console.error('Get customers error:', error);
        res.status(500).json({ success: false, message: 'Müşteriler alınamadı.' });
    }
});

router.post('/customers', authMiddleware, async (req, res) => {
    try {
        const { name, email, phone, company, plan_id, plan_name, plan_price } = req.body;

        const result = await db.query(
            'INSERT INTO customers (name, email, phone, company, plan_id, plan_name, plan_price) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [name, email, phone, company, plan_id, plan_name, plan_price]
        );

        res.json({
            success: true,
            message: 'Müşteri oluşturuldu.',
            data: { id: result.insertId }
        });
    } catch (error) {
        console.error('Create customer error:', error);
        res.status(500).json({ success: false, message: 'Müşteri oluşturulamadı.' });
    }
});

router.put('/customers/:id', authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        await db.query('UPDATE customers SET status = ? WHERE id = ?', [status, id]);
        res.json({ success: true, message: 'Müşteri durumu güncellendi.' });
    } catch (error) {
        console.error('Update customer error:', error);
        res.status(500).json({ success: false, message: 'Müşteri güncellenemedi.' });
    }
});

// ==================== FAQs ROUTES ====================

router.get('/faqs', async (req, res) => {
    try {
        const faqs = await db.query('SELECT * FROM faqs ORDER BY order_index ASC');
        res.json({ success: true, data: faqs });
    } catch (error) {
        console.error('Get FAQs error:', error);
        res.status(500).json({ success: false, message: 'SSS alınamadı.' });
    }
});

router.post('/faqs', authMiddleware, async (req, res) => {
    try {
        const { question, answer } = req.body;

        const result = await db.query(
            `INSERT INTO faqs (question, answer, order_index) 
             VALUES (?, ?, (SELECT COALESCE(MAX(order_index), 0) + 1 FROM faqs f))`,
            [question, answer]
        );

        res.json({
            success: true,
            message: 'SSS oluşturuldu.',
            data: { id: result.insertId }
        });
    } catch (error) {
        console.error('Create FAQ error:', error);
        res.status(500).json({ success: false, message: 'SSS oluşturulamadı.' });
    }
});

router.put('/faqs/:id', authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        const { question, answer, order_index } = req.body;

        await db.query(
            'UPDATE faqs SET question = ?, answer = ?, order_index = ? WHERE id = ?',
            [question, answer, order_index, id]
        );

        res.json({ success: true, message: 'SSS güncellendi.' });
    } catch (error) {
        console.error('Update FAQ error:', error);
        res.status(500).json({ success: false, message: 'SSS güncellenemedi.' });
    }
});

router.delete('/faqs/:id', authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        await db.query('DELETE FROM faqs WHERE id = ?', [id]);
        res.json({ success: true, message: 'SSS silindi.' });
    } catch (error) {
        console.error('Delete FAQ error:', error);
        res.status(500).json({ success: false, message: 'SSS silinemedi.' });
    }
});

// ==================== TESTIMONIALS ROUTES ====================

router.get('/testimonials', async (req, res) => {
    try {
        const testimonials = await db.query('SELECT * FROM testimonials ORDER BY order_index ASC');
        res.json({ success: true, data: testimonials });
    } catch (error) {
        console.error('Get testimonials error:', error);
        res.status(500).json({ success: false, message: 'Referanslar alınamadı.' });
    }
});

router.post('/testimonials', authMiddleware, async (req, res) => {
    try {
        const { name, title, company, content } = req.body;

        const result = await db.query(
            `INSERT INTO testimonials (name, title, company, content, order_index) 
             VALUES (?, ?, ?, ?, (SELECT COALESCE(MAX(order_index), 0) + 1 FROM testimonials t))`,
            [name, title, company, content]
        );

        res.json({
            success: true,
            message: 'Referans oluşturuldu.',
            data: { id: result.insertId }
        });
    } catch (error) {
        console.error('Create testimonial error:', error);
        res.status(500).json({ success: false, message: 'Referans oluşturulamadı.' });
    }
});

router.put('/testimonials/:id', authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        const { name, title, company, content, order_index } = req.body;

        await db.query(
            'UPDATE testimonials SET name = ?, title = ?, company = ?, content = ?, order_index = ? WHERE id = ?',
            [name, title, company, content, order_index, id]
        );

        res.json({ success: true, message: 'Referans güncellendi.' });
    } catch (error) {
        console.error('Update testimonial error:', error);
        res.status(500).json({ success: false, message: 'Referans güncellenemedi.' });
    }
});

router.delete('/testimonials/:id', authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        await db.query('DELETE FROM testimonials WHERE id = ?', [id]);
        res.json({ success: true, message: 'Referans silindi.' });
    } catch (error) {
        console.error('Delete testimonial error:', error);
        res.status(500).json({ success: false, message: 'Referans silinemedi.' });
    }
});

// ==================== REFERENCES ROUTES ====================

router.get('/references', async (req, res) => {
    try {
        const references = await db.query('SELECT * FROM references ORDER BY order_index ASC');
        res.json({ success: true, data: references });
    } catch (error) {
        console.error('Get references error:', error);
        res.status(500).json({ success: false, message: 'Referanslar alınamadı.' });
    }
});

router.post('/references', authMiddleware, async (req, res) => {
    try {
        const { name, logo, website } = req.body;

        const result = await db.query(
            `INSERT INTO references (name, logo, website, order_index) 
             VALUES (?, ?, ?, (SELECT COALESCE(MAX(order_index), 0) + 1 FROM references r))`,
            [name, logo, website]
        );

        res.json({
            success: true,
            message: 'Referans oluşturuldu.',
            data: { id: result.insertId }
        });
    } catch (error) {
        console.error('Create reference error:', error);
        res.status(500).json({ success: false, message: 'Referans oluşturulamadı.' });
    }
});

router.put('/references/:id', authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        const { name, logo, website, order_index } = req.body;

        await db.query(
            'UPDATE references SET name = ?, logo = ?, website = ?, order_index = ? WHERE id = ?',
            [name, logo, website, order_index, id]
        );

        res.json({ success: true, message: 'Referans güncellendi.' });
    } catch (error) {
        console.error('Update reference error:', error);
        res.status(500).json({ success: false, message: 'Referans güncellenemedi.' });
    }
});

router.delete('/references/:id', authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        await db.query('DELETE FROM references WHERE id = ?', [id]);
        res.json({ success: true, message: 'Referans silindi.' });
    } catch (error) {
        console.error('Delete reference error:', error);
        res.status(500).json({ success: false, message: 'Referans silinemedi.' });
    }
});

// ==================== COMPARISON FEATURES ROUTES ====================

router.get('/comparison', async (req, res) => {
    try {
        const features = await db.query('SELECT * FROM comparison_features ORDER BY order_index ASC');

        const parsedFeatures = features.map(feature => ({
            ...feature,
            values: JSON.parse(feature.values || '{}')
        }));

        res.json({ success: true, data: parsedFeatures });
    } catch (error) {
        console.error('Get comparison error:', error);
        res.status(500).json({ success: false, message: 'Karşılaştırma özellikleri alınamadı.' });
    }
});

router.post('/comparison', authMiddleware, async (req, res) => {
    try {
        const { name, values } = req.body;

        const result = await db.query(
            `INSERT INTO comparison_features (name, values, order_index) 
             VALUES (?, ?, (SELECT COALESCE(MAX(order_index), 0) + 1 FROM comparison_features c))`,
            [name, JSON.stringify(values)]
        );

        res.json({
            success: true,
            message: 'Özellik oluşturuldu.',
            data: { id: result.insertId }
        });
    } catch (error) {
        console.error('Create comparison feature error:', error);
        res.status(500).json({ success: false, message: 'Özellik oluşturulamadı.' });
    }
});

router.put('/comparison/:id', authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        const { name, values, order_index } = req.body;

        await db.query(
            'UPDATE comparison_features SET name = ?, values = ?, order_index = ? WHERE id = ?',
            [name, JSON.stringify(values), order_index, id]
        );

        res.json({ success: true, message: 'Özellik güncellendi.' });
    } catch (error) {
        console.error('Update comparison feature error:', error);
        res.status(500).json({ success: false, message: 'Özellik güncellenemedi.' });
    }
});

router.delete('/comparison/:id', authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        await db.query('DELETE FROM comparison_features WHERE id = ?', [id]);
        res.json({ success: true, message: 'Özellik silindi.' });
    } catch (error) {
        console.error('Delete comparison feature error:', error);
        res.status(500).json({ success: false, message: 'Özellik silinemedi.' });
    }
});

// ==================== SETTINGS ROUTES ====================

router.get('/settings', async (req, res) => {
    try {
        const settings = await db.query('SELECT * FROM settings');

        // Convert to key-value object
        const settingsObj = {};
        settings.forEach(setting => {
            settingsObj[setting.setting_key] = setting.setting_value;
        });

        res.json({ success: true, data: settingsObj });
    } catch (error) {
        console.error('Get settings error:', error);
        res.status(500).json({ success: false, message: 'Ayarlar alınamadı.' });
    }
});

router.post('/settings', authMiddleware, async (req, res) => {
    try {
        const settings = req.body;

        // Upsert each setting
        for (const [key, value] of Object.entries(settings)) {
            await db.query(
                `INSERT INTO settings (setting_key, setting_value) 
                 VALUES (?, ?) 
                 ON DUPLICATE KEY UPDATE setting_value = ?`,
                [key, value, value]
            );
        }

        res.json({ success: true, message: 'Ayarlar kaydedildi.' });
    } catch (error) {
        console.error('Save settings error:', error);
        res.status(500).json({ success: false, message: 'Ayarlar kaydedilemedi.' });
    }
});

// ==================== STATISTICS ROUTE ====================

router.get('/stats', authMiddleware, async (req, res) => {
    try {
        const [plansCount] = await db.query('SELECT COUNT(*) as count FROM plans');
        const [demosCount] = await db.query('SELECT COUNT(*) as count FROM demos');
        const [customersCount] = await db.query('SELECT COUNT(*) as count FROM customers');
        const [pendingDemos] = await db.query('SELECT COUNT(*) as count FROM demos WHERE status = "pending"');
        const [activeCustomers] = await db.query('SELECT COUNT(*) as count FROM customers WHERE status = "active"');
        const [revenue] = await db.query('SELECT COALESCE(SUM(plan_price), 0) as total FROM customers');

        res.json({
            success: true,
            data: {
                totalPlans: plansCount[0].count,
                totalDemos: demosCount[0].count,
                totalCustomers: customersCount[0].count,
                pendingDemos: pendingDemos[0].count,
                activeCustomers: activeCustomers[0].count,
                totalRevenue: revenue[0].total
            }
        });
    } catch (error) {
        console.error('Get stats error:', error);
        res.status(500).json({ success: false, message: 'İstatistikler alınamadı.' });
    }
});

module.exports = router;
