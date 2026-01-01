/**
 * SoftMax - Central Configuration
 * Environment-based configuration management
 */

require('dotenv').config();

const config = {
    // Environment
    env: process.env.NODE_ENV || 'development',
    port: process.env.PORT || 3000,
    
    // Database
    database: {
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT) || 3306,
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'softmax_db',
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0
    },
    
    // JWT
    jwt: {
        secret: process.env.JWT_SECRET || 'change-this-secret-in-production',
        expiresIn: '24h'
    },
    
    // Admin
    admin: {
        username: process.env.ADMIN_USERNAME || 'admin',
        password: process.env.ADMIN_PASSWORD || 'admin123'
    },
    
    // CORS
    cors: {
        origins: process.env.ALLOWED_ORIGINS 
            ? process.env.ALLOWED_ORIGINS.split(',')
            : ['http://localhost:3000']
    },
    
    // Rate Limiting
    rateLimit: {
        windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
        max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100
    },
    
    // Default Values
    defaults: {
        plans: [
            {
                name: 'Başlangıç',
                price: 299,
                yearlyPrice: 2490,
                description: 'Küçük ekipler için ideal başlangıç paketi',
                features: JSON.stringify(['5 Kullanıcı', '10 GB Depolama', 'Temel Analitik', 'E-posta Desteği']),
                featured: 0,
                order_index: 1
            },
            {
                name: 'Profesyonel',
                price: 799,
                yearlyPrice: 6790,
                description: 'Büyüyen işletmeler için güçlü özellikler',
                features: JSON.stringify(['25 Kullanıcı', '100 GB Depolama', 'Gelişmiş Analitik', 'Öncelikli Destek', 'API Erişimi']),
                featured: 1,
                order_index: 2
            },
            {
                name: 'Kurumsal',
                price: 1999,
                yearlyPrice: 16990,
                description: 'Büyük organizasyonlar için özel çözümler',
                features: JSON.stringify(['Sınırsız Kullanıcı', '1 TB Depolama', 'Özel Raporlama', '7/24 Telefon Desteği', 'Özel Entegrasyonlar']),
                featured: 0,
                order_index: 3
            }
        ],
        
        faqs: [
            {
                question: 'SoftMax nedir ve ne işe yarar?',
                answer: 'SoftMax, işletmelerin dijital dönüşüm süreçlerini hızlandıran, verimliliği artıran ve maliyetleri düşüren kapsamlı bir yazılım platformudur.',
                order_index: 1
            },
            {
                question: 'Kurulum süreci ne kadar sürer?',
                answer: 'Bulut tabanlı yapımız sayesinde kurulum gerekmez. Hesabınızı oluşturduktan sonra hemen kullanmaya başlayabilirsiniz.',
                order_index: 2
            }
        ],
        
        settings: {
            logoIcon: 'S',
            logoText: 'SoftMax',
            footerDescription: 'Modern işletmeler için güçlü yazılım çözümleri.',
            footerCopyright: '© 2024 SoftMax. Tüm hakları saklıdır.',
            contactEmail: 'info@softmax.com',
            contactPhone: '+90 (212) 123 45 67',
            contactAddress: 'Levent Mahallesi, İş Kuleleri\\nNo: 123, Kat: 15\\n34330 Beşiktaş/İstanbul'
        }
    }
};

module.exports = config;
