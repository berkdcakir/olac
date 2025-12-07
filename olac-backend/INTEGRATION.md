# OLAC Backend - Move Integration

Bu dokümantasyon, OLAC Backend API'sinin Sui Move kontratları ile nasıl entegre edildiğini açıklar.

## Uyumluluk Durumu

### ✅ Uyumlu Olanlar

1. **Plan Levels**: 
   - Backend: `0` (free), `1` (pro), `2` (enterprise)
   - Move: `u8` olarak `0`, `1`, `2` bekliyor ✅

2. **Project ID Format**:
   - Backend: UUID (tire'ler kaldırılmış) → hex string'e çevriliyor
   - Move: `vector<u8>` bekliyor ✅

3. **Signature Format**:
   - Backend: Base64 encoded SHA256 hash
   - Move: `vector<u8>` bekliyor (base64 decode edilebilir) ✅

### ⚠️ Placeholder/Gelecek Geliştirmeler

1. **Signature Verification**:
   - **Backend**: Şu anda hash-based pseudo signature (deterministic)
   - **Move**: Placeholder - sadece signature boş değilse geçerli kabul ediyor
   - **Gelecek**: Gerçek cryptographic signature (Ed25519/ECDSA) implement edilecek

2. **Message Format**:
   - **Backend**: `projectId:planLevel:ownerAddress:privateKey`
   - **Move**: Comment'te `project_id || creator || plan_level` yazıyor (placeholder)
   - **Gelecek**: Gerçek signature verification için message format standardize edilecek

## Move Snippet Formatı

Backend'den dönen `moveSnippet` artık doğru formatta:

```move
register_project(registry, creator, x"<project_id_hex>", <plan_level>, x"<signature_hex>", ctx);
```

- `project_id_hex`: Project ID'nin hex string formatı
- `plan_level`: 0, 1, veya 2
- `signature_hex`: Signature'ın base64 decode edilmiş hex formatı

## Kullanım Örneği

1. **Backend'den proje oluştur**:
```bash
POST /api/projects
{
  "name": "My Project",
  "ownerAddress": "0x123...",
  "plan": "free"
}
```

2. **Response'dan moveSnippet'i al**:
```json
{
  "moveSnippet": "register_project(registry, creator, x\"abc123...\", 0, x\"def456...\", ctx);"
}
```

3. **Move kontratında kullan**:
```move
// moveSnippet'i direkt kopyala-yapıştır yapabilirsin
```

## Notlar

- Şu anda signature verification placeholder durumda
- Production'a geçmeden önce gerçek cryptographic signature implement edilmeli
- Backend ve Move'daki message format'ları senkronize edilmeli

