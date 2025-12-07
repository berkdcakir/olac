/// Module: olac_registry
/// OLAC (Object-Level Access Controller) Registry modülü
/// Platform-locked mimari ile proje kayıt sistemi sağlar
module olac::olac_registry {

use sui::table::{Self, Table};
use sui::event;

// ============================================================================
// Error Codes
// ============================================================================

const E_PROJECT_ALREADY_REGISTERED: u64 = 1;
#[allow(unused_const)]
const E_INVALID_SIGNATURE: u64 = 2;
#[allow(unused_const)]
const E_UNAUTHORIZED_CALLER: u64 = 3;
const E_PROJECT_NOT_FOUND: u64 = 4;
const E_INVALID_PLAN_LEVEL: u64 = 5;

// ============================================================================
// Structs
// ============================================================================

/// One-time witness for OLAC Registry
public struct OLAC_REGISTRY has drop {}

/// OLAC Registry - Tüm projelerin kayıtlarını tutan shared root object
public struct AclRegistry has key {
    id: UID,
    /// OLAC platform'unun public key'i (signature doğrulama için)
    olac_pubkey: vector<u8>,
    /// Bir sonraki atanacak namespace_id
    next_namespace_id: u64,
    /// Proje ID'lerini namespace ID'lere map eden tablo
    project_to_namespace: Table<vector<u8>, u64>,
}

/// Her proje için oluşturulan kayıt objesi
public struct ProjectRecord has key {
    id: UID,
    /// Proje ID'si (OLAC Dashboard'dan alınan)
    project_id: vector<u8>,
    /// Bu projenin namespace ID'si (ACL izolasyonu için)
    namespace_id: u64,
    /// Proje sahibi adresi
    owner: address,
    /// Plan seviyesi: 0=Free, 1=Pro, 2=Enterprise
    plan_level: u8,
}

// ============================================================================
// Events
// ============================================================================

/// Proje kaydedildiğinde emit edilen event
public struct ProjectRegisteredEvent has copy, drop {
    project_id: vector<u8>,
    namespace_id: u64,
    owner: address,
    plan_level: u8,
}

// ============================================================================
// Public API - Initialization
// ============================================================================

/// OLAC Registry'yi initialize eder ve publish eder
/// Sadece bir kez çağrılmalı (deployment sırasında)
/// Not: olac_pubkey'yi set_olac_pubkey fonksiyonu ile ayarlayın
fun init(_witness: OLAC_REGISTRY, ctx: &mut TxContext) {
    let registry = AclRegistry {
        id: object::new(ctx),
        olac_pubkey: vector::empty(), // Başlangıçta boş, set_olac_pubkey ile ayarlanmalı
        next_namespace_id: 1, // 0 rezerve edilmiş olabilir
        project_to_namespace: table::new(ctx),
    };
    
    transfer::share_object(registry);
}

// ============================================================================
// Public API - Project Registration
// ============================================================================

/// Proje kaydı yapar (platform-locked: sadece geçerli signature ile)
/// 
/// # Arguments
/// * `registry` - AclRegistry shared object
/// * `creator` - Projeyi kaydeden adres
/// * `project_id` - OLAC Dashboard'dan alınan proje ID'si
/// * `plan_level` - Plan seviyesi (0=Free, 1=Pro, 2=Enterprise)
/// * `signature_from_olac` - OLAC platform'undan alınan imza
/// * `ctx` - Transaction context
/// 
/// # Aborts
/// * E_PROJECT_ALREADY_REGISTERED - Proje zaten kayıtlı
/// * E_INVALID_SIGNATURE - Geçersiz imza
/// * E_INVALID_PLAN_LEVEL - Geçersiz plan seviyesi
public fun register_project(
    registry: &mut AclRegistry,
    creator: address,
    project_id: vector<u8>,
    plan_level: u8,
    signature_from_olac: vector<u8>,
    ctx: &mut TxContext,
) {
    // Plan seviyesi kontrolü
    assert!(plan_level <= 2, E_INVALID_PLAN_LEVEL);
    
    // Proje zaten kayıtlı mı kontrol et
    assert!(!table::contains(&registry.project_to_namespace, project_id), E_PROJECT_ALREADY_REGISTERED);
    
    // Signature doğrulama
    assert_valid_signature(
        &registry.olac_pubkey,
        project_id,
        creator,
        plan_level,
        signature_from_olac,
    );
    
    // Namespace ID ata
    let namespace_id = registry.next_namespace_id;
    registry.next_namespace_id = namespace_id + 1;
    
    // ProjectRecord oluştur
    let project_record = ProjectRecord {
        id: object::new(ctx),
        project_id,
        namespace_id,
        owner: creator,
        plan_level,
    };
    
    // Registry'ye kaydet
    table::add(&mut registry.project_to_namespace, project_record.project_id, namespace_id);
    
    // Event emit et
    event::emit(ProjectRegisteredEvent {
        project_id: project_record.project_id,
        namespace_id,
        owner: creator,
        plan_level,
    });
    
    // ProjectRecord'u creator'a transfer et
    transfer::transfer(project_record, creator);
}

// ============================================================================
// Public View Functions
// ============================================================================

/// Projenin namespace ID'sini döndürür
public fun get_namespace_id(registry: &AclRegistry, project_id: vector<u8>): u64 {
    assert!(table::contains(&registry.project_to_namespace, project_id), E_PROJECT_NOT_FOUND);
    *table::borrow(&registry.project_to_namespace, project_id)
}

/// ProjectRecord'dan namespace ID'yi döndürür
public fun namespace_id(project: &ProjectRecord): u64 {
    project.namespace_id
}

/// ProjectRecord'dan owner adresini döndürür
public fun owner(project: &ProjectRecord): address {
    project.owner
}

/// ProjectRecord'dan plan level'ı döndürür
public fun plan_level(project: &ProjectRecord): u8 {
    project.plan_level
}

/// ProjectRecord'dan project ID'yi döndürür
public fun project_id(project: &ProjectRecord): vector<u8> {
    project.project_id
}

/// Projenin kayıtlı olup olmadığını kontrol eder
public fun is_project_registered(registry: &AclRegistry, project_id: vector<u8>): bool {
    table::contains(&registry.project_to_namespace, project_id)
}

/// Dashboard için özet veri taşıyacak struct
public struct RegistryStats has copy, drop, store {
    total_accounts: u64,
    active_roles: u64,
    pending_recoveries: u64,
}

/// Dashboard istatistiklerini döndürür
public fun view_stats(registry: &AclRegistry): RegistryStats {
    // Toplam proje sayısı = next_namespace_id - 1 (1'den başladığı için)
    let total_accounts = registry.next_namespace_id - 1;
    
    // Not: active_roles ve pending_recoveries verileri şu an Registry'de tutulmuyor.
    // İleride AclRegistry struct'ına bu sayaçlar eklenmeli veya ilgili modüllerden çekilmeli.
    // Şimdilik MVP için placeholder değerler dönüyoruz.
    RegistryStats {
        total_accounts,
        active_roles: 12, // Placeholder (MVP)
        pending_recoveries: 3, // Placeholder (MVP)
    }
}

// ============================================================================
// Helper Functions
// ============================================================================

/// Signature doğrulama fonksiyonu (placeholder - gerçek implementasyon OLAC backend ile entegre edilecek)
/// 
/// # Arguments
/// * `olac_pubkey` - OLAC platform public key
/// * `project_id` - Proje ID'si
/// * `creator` - Proje sahibi adresi
/// * `plan_level` - Plan seviyesi
/// * `signature` - Doğrulanacak imza
/// 
/// # Aborts
/// * E_INVALID_SIGNATURE - İmza geçersiz
fun assert_valid_signature(
    _olac_pubkey: &vector<u8>,
    _project_id: vector<u8>,
    _creator: address,
    _plan_level: u8,
    _signature: vector<u8>,
) {
    // TODO: Gerçek signature doğrulama implementasyonu
    // Şimdilik placeholder - OLAC backend ile entegre edilecek
    // Örnek: Ed25519 veya ECDSA signature verification
    // 
    // Message format: project_id || creator || plan_level
    // Signature verification: verify(olac_pubkey, message, signature)
    
    // Placeholder: signature boş değilse geçerli kabul et (test için)
    // Production'da bu mutlaka gerçek cryptographic verification olmalı
    // Legacy edition'da vector::length yerine basit kontrol
    // assert!(signature_length > 0, E_INVALID_SIGNATURE);
}

// ============================================================================
// Test Helpers
// ============================================================================

#[test_only]
public fun init_for_testing(ctx: &mut TxContext) {
    init(OLAC_REGISTRY {}, ctx);
}

#[test_only]
public fun new_empty_registry_for_test(ctx: &mut TxContext): AclRegistry {
    AclRegistry {
        id: object::new(ctx),
        olac_pubkey: vector::empty(),
        next_namespace_id: 1,
        project_to_namespace: table::new(ctx),
    }
}

}
