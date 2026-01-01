/**
 * SoftMax - Database Initialization Script
 * Initialize database with default data
 */

const bcrypt = require('bcryptjs');
const db = require('../config/database');
const config = require('../config/config');

async function initializeDatabase() {
    try {
        console.log('🔄 Veritabanı başlatılıyor...\n');

        // Test connection
        const isConnected = await db.testConnection();
        if (!isConnected) {
            console.error('❌ Veritabanı bağlantısı başarısız!');
            process.exit(1);
        }

        // Initialize tables
        await db.initializeTables();

        // Check if admin user exists
        const adminUsers = await db.query('SELECT * FROM admin_users');

        if (adminUsers.length === 0) {
            console.log('📌 Admin kullanıcısı oluşturuluyor...');

            // Hash password
            const hashedPassword = await bcrypt.hash(config.admin.password, 10);

            // Create admin user
            await db.query(
                'INSERT INTO admin_users (username, password) VALUES (?, ?)',
                [config.admin.username, hashedPassword]
            );

            console.log('✓ Admin kullanıcısı oluşturuldu');
            console.log(`  Kullanıcı Adı: ${config.admin.username}`);
            console.log(`  Şifre: ${config.admin.password}`);
        } else {
            console.log('✓ Admin kullanıcısı mevcut');
        }

        // Check if plans exist
        const plans = await db.query('SELECT * FROM plans');

        if (plans.length === 0) {
            console.log('\n📌 Varsayılan planlar oluşturuluyor...');

            for (const plan of config.defaults.plans) {
                await db.query(
                    `INSERT INTO plans (name, price, yearly_price, description, features, featured, order_index) 
                     VALUES (?, ?, ?, ?, ?, ?, ?)`,
                    [
                        plan.name,
                        plan.price,
                        plan.yearlyPrice,
                        plan.description,
                        plan.features,
                        plan.featured,
                        plan.order_index
                    ]
                );
            }

            console.log(`✓ ${config.defaults.plans.length} plan oluşturuldu`);
        } else {
            console.log(`✓ ${plans.length} plan mevcut`);
        }

        // Check if FAQs exist
        const faqs = await db.query('SELECT * FROM faqs');

        if (faqs.length === 0) {
            console.log('\n📌 Varsayılan SSS oluşturuluyor...');

            for (const faq of config.defaults.faqs) {
                await db.query(
                    `INSERT INTO faqs (question, answer, order_index) VALUES (?, ?, ?)`,
                    [faq.question, faq.answer, faq.order_index]
                );
            }

            console.log(`✓ ${config.defaults.faqs.length} SSS oluşturuldu`);
        } else {
            console.log(`✓ ${faqs.length} SSS mevcut`);
        }

        // Check if settings exist
        const settings = await db.query('SELECT * FROM settings');

        if (settings.length === 0) {
            console.log('\n📌 Varsayılan ayarlar oluşturuluyor...');

            for (const [key, value] of Object.entries(config.defaults.settings)) {
                await db.query(
                    'INSERT INTO settings (setting_key, setting_value) VALUES (?, ?)',
                    [key, value]
                );
            }

            console.log(`✓ ${Object.keys(config.defaults.settings).length} ayar oluşturuldu`);
        } else {
            console.log(`✓ ${settings.length} ayar mevcut`);
        }

        console.log('\n✅ Veritabanı başarıyla başlatıldı!\n');
        process.exit(0);
    } catch (error) {
        console.error('❌ Veritabanı başlatma hatası:', error);
        process.exit(1);
    }
}

initializeDatabase();
