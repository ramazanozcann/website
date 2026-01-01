/**
 * SoftMax - Main Server
 * Express server with MySQL backend
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const config = require('./config/config');
const db = require('./config/database');
const apiRoutes = require('./routes/api');

const app = express();

// ==================== MIDDLEWARE ====================

// Security headers
app.use(helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false
}));

// CORS
app.use(cors({
    origin: config.cors.origins,
    credentials: true
}));

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
    windowMs: config.rateLimit.windowMs,
    max: config.rateLimit.max,
    message: { success: false, message: 'Çok fazla istek gönderildi. Lütfen daha sonra tekrar deneyin.' }
});
app.use('/api/', limiter);

// ==================== STATIC FILES ====================

// Serve static files from the root directory
app.use(express.static(path.join(__dirname, '..')));

// ==================== API ROUTES ====================

app.use('/api', apiRoutes);

// ==================== ROOT ROUTE ====================

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'index.html'));
});

// ==================== ERROR HANDLER ====================

app.use((err, req, res, next) => {
    console.error('Server error:', err);
    res.status(500).json({
        success: false,
        message: 'Sunucu hatası oluştu.'
    });
});

// ==================== START SERVER ====================

async function startServer() {
    try {
        // Test database connection
        const isConnected = await db.testConnection();

        if (!isConnected) {
            console.error('⚠️  Sunucu başlatılamadı: Veritabanı bağlantısı başarısız.');
            console.log('\n📝 Lütfen .env dosyanızı kontrol edin:');
            console.log('   - DB_HOST, DB_USER, DB_PASSWORD ve DB_NAME ayarlarını doğrulayın');
            console.log('   - MySQL sunucusunun çalıştığından emin olun\n');
            process.exit(1);
        }

        // Initialize database tables
        await db.initializeTables();

        // Start server
        app.listen(config.port, () => {
            console.log('\n✓ Sunucu başlatıldı!');
            console.log(`✓ Port: ${config.port}`);
            console.log(`✓ Environment: ${config.env}`);
            console.log(`✓ URL: http://localhost:${config.port}`);
            console.log('\n📌 Veritabanını başlatmak için: npm run init-db\n');
        });
    } catch (error) {
        console.error('❌ Sunucu başlatma hatası:', error);
        process.exit(1);
    }
}

startServer();
