# OLAC Backend

OLAC (Object-Level Access Controller) Backend API - Sui üzerinde çalışan OLAC framework'ünün dashboard ve platform tarafı.

## Kurulum

```bash
# Bağımlılıkları yükle
npm install

# .env dosyasını oluştur
cp .env.example .env

# .env dosyasını düzenle ve gerekli değerleri gir
```

## Çalıştırma

```bash
# Development mode (hot reload)
npm run dev

# Production build
npm run build
npm start
```

## API Endpoints

### Projects

- `POST /api/projects` - Yeni proje oluştur
- `GET /api/projects` - Tüm projeleri listele (veya `?owner=0x...` ile filtrele)
- `GET /api/projects/:id` - Proje detayını getir

### Policy Packs

- `GET /api/policy-packs` - Tüm policy pack'leri listele
- `GET /api/policy-packs/:id` - Policy pack detayını getir

### Health Check

- `GET /health` - Server durumu

## Proje Yapısı

```
olac-backend/
├── src/
│   ├── config/          # Konfigürasyon
│   ├── core/            # Core utilities (Sui client, signer)
│   ├── modules/         # Business logic modülleri
│   │   ├── projects/    # Proje yönetimi
│   │   ├── policy-packs/# Policy pack'ler
│   │   └── plans/       # Plan yönetimi
│   ├── routes.ts        # Route tanımları
│   └── server.ts        # Express server
├── package.json
├── tsconfig.json
└── .env.example
```

## Environment Variables

- `PORT` - Server port (default: 4000)
- `NODE_ENV` - Environment (development/production)
- `SUI_RPC_URL` - Sui RPC endpoint
- `OLAC_BACKEND_PRIVATE_KEY` - OLAC backend private key (signature için)

## License

MIT

