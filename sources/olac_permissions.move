/// Module: olac_permissions
/// OLAC Permission tanımlama ve yönetim modülü
/// Her proje kendi namespace'inde permission tanımlayabilir
module olac::olac_permissions {

use sui::table::{Self, Table};
use sui::event;
use olac::olac_registry::{Self, ProjectRecord};

// ============================================================================
// Error Codes
// ============================================================================

const E_PERMISSION_ALREADY_EXISTS: u64 = 100;
const E_PERMISSION_NOT_FOUND: u64 = 101;
const E_UNAUTHORIZED: u64 = 102;
#[allow(unused_const)]
const E_INVALID_NAMESPACE: u64 = 103;

// ============================================================================
// Structs
// ============================================================================

/// One-time witness for OLAC Permissions
public struct OLAC_PERMISSIONS has drop {}

/// Permission tanımı
public struct PermissionDef has store, copy, drop {
    /// Permission ID'si (namespace içinde unique)
    id: u64,
    /// Permission adı
    name: vector<u8>,
    /// Permission açıklaması
    description: vector<u8>,
    /// Yüksek riskli işlem mi? (timelock gerektirir)
    is_high_risk: bool,
}

/// Permission Registry - Tüm namespace'lerdeki permission'ları tutar
/// Key: (namespace_id, permission_id) -> PermissionDef
public struct PermissionRegistry has key {
    id: UID,
    /// Namespace ve permission ID'lerini PermissionDef'e map eden tablo
    /// Key format: namespace_id || permission_id (concatenated)
    permissions: Table<u128, PermissionDef>,
}

// ============================================================================
// Events
// ============================================================================

/// Permission kaydedildiğinde emit edilen event
public struct PermissionRegisteredEvent has copy, drop {
    namespace_id: u64,
    permission_id: u64,
    name: vector<u8>,
    is_high_risk: bool,
}

// ============================================================================
// Public API - Initialization
// ============================================================================

/// Permission Registry'yi initialize eder
fun init(_witness: OLAC_PERMISSIONS, ctx: &mut TxContext) {
    let registry = PermissionRegistry {
        id: object::new(ctx),
        permissions: table::new(ctx),
    };
    
    transfer::share_object(registry);
}

// ============================================================================
// Public API - Permission Management
// ============================================================================

/// Yeni bir permission tanımlar
/// 
/// # Arguments
/// * `project` - ProjectRecord referansı (namespace ve authorization için)
/// * `registry` - PermissionRegistry shared object
/// * `permission_id` - Permission ID'si (namespace içinde unique)
/// * `name` - Permission adı
/// * `description` - Permission açıklaması
/// * `is_high_risk` - Yüksek riskli işlem mi?
/// * `ctx` - Transaction context
/// 
/// # Aborts
/// * E_UNAUTHORIZED - Çağıran adres proje sahibi değil
/// * E_PERMISSION_ALREADY_EXISTS - Aynı namespace'de aynı ID'li permission zaten var
public fun register_permission(
    project: &ProjectRecord,
    registry: &mut PermissionRegistry,
    permission_id: u64,
    name: vector<u8>,
    description: vector<u8>,
    is_high_risk: bool,
    ctx: &mut TxContext,
) {
    // Sadece proje sahibi permission tanımlayabilir
    assert!(olac_registry::owner(project) == tx_context::sender(ctx), E_UNAUTHORIZED);
    
    let namespace_id = olac_registry::namespace_id(project);
    let key = make_key(namespace_id, permission_id);
    
    // Aynı namespace'de aynı ID'li permission zaten var mı?
    assert!(!table::contains(&registry.permissions, key), E_PERMISSION_ALREADY_EXISTS);
    
    let permission = PermissionDef {
        id: permission_id,
        name,
        description,
        is_high_risk,
    };
    
    table::add(&mut registry.permissions, key, permission);
    
    event::emit(PermissionRegisteredEvent {
        namespace_id,
        permission_id,
        name: table::borrow(&registry.permissions, key).name,
        is_high_risk,
    });
}

// ============================================================================
// Public View Functions
// ============================================================================

/// Permission tanımını döndürür
/// 
/// # Arguments
/// * `registry` - PermissionRegistry
/// * `namespace_id` - Namespace ID
/// * `permission_id` - Permission ID
/// 
/// # Aborts
/// * E_PERMISSION_NOT_FOUND - Permission bulunamadı
public fun get_permission(
    registry: &PermissionRegistry,
    namespace_id: u64,
    permission_id: u64,
): PermissionDef {
    let key = make_key(namespace_id, permission_id);
    assert!(table::contains(&registry.permissions, key), E_PERMISSION_NOT_FOUND);
    *table::borrow(&registry.permissions, key)
}

/// Permission'ın yüksek riskli olup olmadığını kontrol eder
public fun is_high_risk(
    registry: &PermissionRegistry,
    namespace_id: u64,
    permission_id: u64,
): bool {
    let permission = get_permission(registry, namespace_id, permission_id);
    permission.is_high_risk
}

/// Permission'ın var olup olmadığını kontrol eder
public fun permission_exists(
    registry: &PermissionRegistry,
    namespace_id: u64,
    permission_id: u64,
): bool {
    let key = make_key(namespace_id, permission_id);
    table::contains(&registry.permissions, key)
}

// ============================================================================
// Helper Functions
// ============================================================================

/// Namespace ID ve permission ID'yi birleştirerek unique key oluşturur
/// Key format: namespace_id (64 bit) || permission_id (64 bit) = 128 bit
fun make_key(namespace_id: u64, permission_id: u64): u128 {
    let namespace_128 = (namespace_id as u128);
    let permission_128 = (permission_id as u128);
    (namespace_128 << 64) | permission_128
}

// ============================================================================
// Test Helpers
// ============================================================================

#[test_only]
public fun init_for_testing(ctx: &mut TxContext) {
    init(OLAC_PERMISSIONS {}, ctx);
}

#[test_only]
public fun new_empty_storage_for_test(ctx: &mut TxContext): PermissionRegistry {
    PermissionRegistry {
        id: object::new(ctx),
        permissions: table::new(ctx),
    }
}

}
