# SoftMax Admin Panel

Modern ve dinamik yönetim paneli ile sunucu hazır web uygulaması.

## 🚀 Özellikler

- ✅ MySQL/PostgreSQL veritabanı desteği
- ✅ RESTful API backend
- ✅ JWT authentication
- ✅ LocalStorage fallback (offline çalışma)
- ✅ Dinamik konfigürasyon sistemi
- ✅ Rate limiting ve güvenlik
- ✅ Responsive admin panel

## 📋 Gereksinimler

- Node.js (v14 veya üzeri)
- MySQL veya PostgreSQL
- npm veya yarn

## 🛠️ Kurulum

### 1. Bağımlılıkları Yükleyin

```bash
npm install
```

### 2. Environment Dosyasını Oluşturun

`.env.example` dosyasını `.env` olarak kopyalayın ve kendi ayarlarınızı girin:

```bash
cp .env.example .env
```

`.env` dosyasını düzenleyin:

```env
# Database
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=softmax_db

# JWT Secret (güvenli bir değer kullanın)
JWT_SECRET=your_very_secure_secret_key

# Admin Credentials
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123
```

### 3. Veritabanını Oluşturun

MySQL'de veritabanı oluşturun:

```sql
CREATE DATABASE softmax_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 4. Veritabanını Başlatın

Tabloları oluşturun ve varsayılan verileri yükleyin:

```bash
npm run init-db
```

### 5. Sunucuyu Başlatın

Development modunda:

```bash
npm run dev
```

Production modunda:

```bash
npm start
```

Sunucu `http://localhost:3000` adresinde çalışacaktır.

## 📁 Proje Yapısı

```
jsproje/
├── server/
│   ├── config/
│   │   ├── config.js          # Merkezi konfigürasyon
│   │   └── database.js         # Veritabanı bağlantısı
│   ├── middleware/
│   │   └── auth.js             # Authentication middleware
│   ├── routes/
│   │   └── api.js              # API routes
│   ├── scripts/
│   │   └── init-database.js    # Veritabanı başlatma
│   └── server.js               # Ana sunucu
├── js/
│   ├── api-client.js           # Frontend API client
│   ├── storage.js              # Storage katmanı
│   └── admin/                  # Admin panel scripts
├── admin/                      # Admin panel HTML
├── .env                        # Environment variables (git'e eklenmez)
├── .env.example                # Environment şablonu
├── package.json
└── README.md
```

## 🔐 Admin Panel

Admin panele erişim: `http://localhost:3000/admin/`

Varsayılan kullanıcı:
- **Kullanıcı Adı:** admin
- **Şifre:** admin123

> ⚠️ **Önemli:** Production'da mutlaka şifrenizi değiştirin!

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/login` - Admin girişi

### Plans
- `GET /api/plans` - Tüm planları getir
- `POST /api/plans` - Yeni plan oluştur (🔒 Auth)
- `PUT /api/plans/:id` - Plan güncelle (🔒 Auth)
- `DELETE /api/plans/:id` - Plan sil (🔒 Auth)

### Demos
- `GET /api/demos` - Demo taleplerini getir (🔒 Auth)
- `POST /api/demos` - Demo talebi oluştur
- `PUT /api/demos/:id` - Demo durumu güncelle (🔒 Auth)
- `DELETE /api/demos/:id` - Demo sil (🔒 Auth)

### Customers
- `GET /api/customers` - Müşterileri getir (🔒 Auth)
- `POST /api/customers` - Müşteri oluştur (🔒 Auth)
- `PUT /api/customers/:id` - Müşteri güncelle (🔒 Auth)

### FAQs, Testimonials, References, vs.
Benzer CRUD endpoints tüm kaynaklar için mevcut.

### Settings
- `GET /api/settings` - Ayarları getir
- `POST /api/settings` - Ayarları kaydet (🔒 Auth)

### Stats
- `GET /api/stats` - İstatistikleri getir (🔒 Auth)

## 🚢 Deployment (VPS)

### 1. Sunucuya Dosyaları Yükleyin

```bash
# Git ile
git clone your-repo-url
cd jsproje

# veya SCP/FTP ile dosyaları yükleyin
```

### 2. Bağımlılıkları Yükleyin

```bash
npm install --production
```

### 3. Environment Ayarlarını Yapın

`.env` dosyasını production değerleriyle oluşturun.

### 4. PM2 ile Sunucuyu Başlatın

```bash
# PM2 yükle (global)
npm install -g pm2

# Sunucuyu başlat
pm2 start server/server.js --name softmax

# Otomatik başlatma
pm2 startup
pm2 save
```

### 5. Nginx Reverse Proxy (Opsiyonel)

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## 🔧 Konfigürasyon

Tüm konfigürasyon `server/config/config.js` dosyasında merkezi olarak yönetiliyor.

Environment variables ile override edilebilir:
- `NODE_ENV` - development/production
- `PORT` - Sunucu portu
- `DB_*` - Veritabanı ayarları
- `JWT_SECRET` - JWT token secret
- `ALLOWED_ORIGINS` - CORS allowed origins

## 📝 Notlar

- LocalStorage yedekleme mekanizması offline çalışmayı sağlar
- API bağlantı hatalarında otomatik olarak LocalStorage kullanılır
- Production'da `JWT_SECRET` değerini mutlaka değiştirin
- Veritabanı yedeklemelerini düzenli yapın

## 🆘 Sorun Giderme

### Veritabanı bağlantı hatası

`.env` dosyasındaki DB bilgilerini kontrol edin:
```bash
# MySQL çalışıyor mu?
sudo systemctl status mysql

# Kullanıcının izinlerini kontrol edin
mysql -u root -p
GRANT ALL PRIVILEGES ON softmax_db.* TO 'your_user'@'localhost';
FLUSH PRIVILEGES;
```

### Port zaten kullanımda

`.env` dosyasında farklı bir port belirleyin:
```env
PORT=3001
```

## 📄 Lisans

MIT
