# OLAC - Object-Level Access Controller

OLAC, Sui blockchain üzerinde çalışan, akıllı hesap yönetimi ve kurtarma (recovery) sistemleri için geliştirilmiş bir access control platformudur. Guardian tabanlı kurtarma, rol bazlı izin yönetimi ve zaman kilitleme (timelock) özellikleri sunar.

## 📋 İçindekiler

- [Özellikler](#özellikler)
- [Proje Yapısı](#proje-yapısı)
- [Kurulum](#kurulum)
- [Kullanım](#kullanım)
- [Move Kontratları](#move-kontratları)
- [API Dokümantasyonu](#api-dokümantasyonu)
- [Geliştirme](#geliştirme)
- [Test](#test)
- [Lisans](#lisans)

## ✨ Özellikler

### Move Kontratları
- **Rol Yönetimi**: Namespace bazlı rol tanımlama ve atama
- **İzin Sistemi**: Rol-permission mapping ve access control
- **Guardian Sistemi**: Çoklu guardian desteği ve eşik (threshold) bazlı onay
- **Timelock**: Zaman bazlı işlem kuyruğu ve gecikmeli yürütme
- **Registry**: Proje ve principal kayıt sistemi
- **Bindings**: Principal-role-permission bağlantıları

### Backend API
- RESTful API endpoints
- API key authentication
- Rate limiting
- Usage logging
- Enterprise plan yönetimi
- SDK endpoint (`/install/sdk-node`)

### Frontend Dashboard
- Kullanıcı portalı (Free/Pro/Enterprise planları)
- Admin dashboard
- Proje yönetimi
- API key yönetimi
- Sui wallet entegrasyonu
- Proje oluşturma ve detay görüntüleme

## 🏗️ Proje Yapısı

```
olac/
├── sources/                 # Move kontratları
│   ├── olac_roles.move
│   ├── olac_permissions.move
│   ├── olac_guardians.move
│   ├── olac_timelock.move
│   ├── olac_registry.move
│   ├── olac_bindings.move
│   └── olac_user_portal.move
├── tests/                   # Move testleri
│   ├── olac_roles_tests.move
│   ├── olac_permissions_tests.move
│   ├── olac_guardians_tests.move
│   ├── olac_timelock_tests.move
│   ├── olac_registry_tests.move
│   └── olac_bindings_tests.move
├── olac-backend/           # Node.js/Express backend
│   ├── src/
│   │   ├── routes/         # API routes
│   │   ├── modules/        # Business logic
│   │   ├── middleware/     # Auth, rate limiting
│   │   └── server.ts       # Express server
│   └── package.json
├── olac-frontend/          # Next.js frontend
│   ├── app/                # Next.js app router
│   ├── components/         # React components
│   ├── lib/                # Utilities
│   └── package.json
└── Move.toml              # Move proje konfigürasyonu
```

## 🚀 Kurulum

### Gereksinimler

- Node.js 18+ ve npm
- Sui CLI (Move kontratları için)
- Rust (Move derlemesi için)

### 1. Move Kontratlarını Derleme

```bash
# Sui CLI kurulumu (eğer yoksa)
cargo install --locked --git https://github.com/MystenLabs/sui.git --branch devnet sui

# Move kontratlarını derle
sui move build

# Testleri çalıştır
sui move test
```

### 2. Backend Kurulumu

```bash
cd olac-backend

# Bağımlılıkları yükle
npm install

# Environment değişkenlerini ayarla
cp .env.example .env
# .env dosyasını düzenle

# Development modunda çalıştır
npm run dev

# Production build
npm run build
npm start
```

### 3. Frontend Kurulumu

```bash
cd olac-frontend

# Bağımlılıkları yükle
npm install

# Development modunda çalıştır
npm run dev

# Production build
npm run build
npm start
```

## 💻 Kullanım

### SDK Kurulumu

```bash
# SDK'yı indir
curl -o olacClient.js "http://localhost:3000/install/sdk-node"
```

### SDK Kullanımı

```javascript
// index.js
import { OlacClient } from "./olacClient.js";

const client = new OlacClient({
  apiKey: process.env.OLAC_API_KEY,
  baseUrl: process.env.OLAC_BASE_URL || "http://localhost:3000/v1",
});

// Cüzdan kaydet
const wallet = await client.registerWallet({
  walletAddress: "0x...",
  network: "sui:testnet",
  guardians: [
    { address: "0xG1...", weight: 1 },
    { address: "0xG2...", weight: 1 },
  ],
  threshold: 2,
});

// Recovery isteği
const recovery = await client.requestRecovery({
  walletAddress: "0x...",
  newOwner: "0xNEW...",
  reason: "Lost private key",
});
```

### Frontend Kullanımı

1. Frontend'i başlat: `cd olac-frontend && npm run dev`
2. Tarayıcıda aç: `http://localhost:3000`
3. Wallet bağla (Pro/Enterprise için zorunlu)
4. Proje oluştur ve API key'ini al

## 📜 Move Kontratları

### Modüller

#### `olac_roles`
Rol tanımlama ve atama sistemi. Namespace bazlı rol yönetimi.

```move
// Rol oluştur
public entry fun create_role(
    storage: &mut RoleStorage,
    namespace_id: u64,
    role_id: u64,
    ctx: &mut TxContext
);

// Role ata
public entry fun assign_role(
    storage: &mut RoleStorage,
    principal: address,
    namespace_id: u64,
    role_id: u64,
    ctx: &mut TxContext
);
```

#### `olac_permissions`
Rol-permission mapping ve access control.

#### `olac_guardians`
Guardian kayıt ve recovery request yönetimi.

#### `olac_timelock`
Zaman bazlı işlem kuyruğu.

#### `olac_registry`
Proje ve principal kayıt sistemi.

#### `olac_bindings`
Principal-role-permission bağlantıları.

### Test Çalıştırma

```bash
# Tüm testleri çalıştır
sui move test

# Belirli bir test modülü
sui move test --filter olac_roles_tests
```

## 🔌 API Dokümantasyonu

### Endpoints

#### MVP Endpoints

- `POST /api/mvp/projects` - Proje oluştur
- `GET /install/sdk-node` - SDK indir
- `POST /v1/wallets/register` - Cüzdan kaydet
- `POST /v1/recovery/request` - Recovery isteği oluştur

#### Enterprise Endpoints

- `GET /api/projects` - Projeleri listele
- `POST /api/projects` - Proje oluştur
- `GET /api/projects/:id/api-keys` - API key'leri listele
- `POST /api/projects/:id/api-keys` - API key oluştur

### Authentication

API key authentication kullanılır:

```bash
curl -H "Authorization: Bearer YOUR_API_KEY" \
     http://localhost:3000/api/projects
```

## 🛠️ Geliştirme

### Move Kontratları Geliştirme

1. `sources/` klasöründe kontratları düzenle
2. `sui move build` ile derle
3. `sui move test` ile test et
4. `tests/` klasöründe test yaz

### Backend Geliştirme

```bash
cd olac-backend
npm run dev  # Hot reload ile çalışır
```

### Frontend Geliştirme

```bash
cd olac-frontend
npm run dev  # http://localhost:3000
```

### Test Yazma

#### Move Testleri

```move
#[test_only]
module olac::my_module_tests {
    use sui::test_scenario;
    
    #[test]
    fun test_my_function() {
        let owner = @0xA;
        let mut scenario = test_scenario::begin(owner);
        // Test kodunuz
        test_scenario::end(scenario);
    }
}
```

## 📝 Planlar

- **Free Plan**: 1 proje, temel özellikler
- **Pro Plan**: 5 proje, gelişmiş loglama
- **Enterprise Plan**: Sınırsız proje, özel paketler, SLA

## 🧪 Test

```bash
# Move testleri
sui move test

# Backend testleri (gelecekte eklenecek)
cd olac-backend
npm test

# Frontend testleri (gelecekte eklenecek)
cd olac-frontend
npm test
```

## 📄 Lisans

MIT License

## 🤝 Katkıda Bulunma

1. Fork yapın
2. Feature branch oluşturun (`git checkout -b feature/amazing-feature`)
3. Commit yapın (`git commit -m 'Add amazing feature'`)
4. Push yapın (`git push origin feature/amazing-feature`)
5. Pull Request açın

## 📞 İletişim

Sorularınız için issue açabilirsiniz.

## 🙏 Teşekkürler

- Sui Foundation
- Mysten Labs
- Tüm katkıda bulunanlar

---

**Not**: Bu proje aktif geliştirme aşamasındadır. Production kullanımı için dikkatli olun.
