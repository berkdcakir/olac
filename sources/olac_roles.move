/// Module: olac_roles
/// OLAC Role tanımlama ve yönetim modülü
/// Roller permission'ları gruplar ve namespace'e göre izole edilir
module olac::olac_roles {

use sui::table::{Self, Table};
use sui::event;
use olac::olac_registry::{Self, ProjectRecord};

// ============================================================================
// Error Codes
// ============================================================================

const E_ROLE_ALREADY_EXISTS: u64 = 200;
const E_ROLE_NOT_FOUND: u64 = 201;
const E_UNAUTHORIZED: u64 = 202;
const E_PERMISSION_NOT_IN_ROLE: u64 = 203;
const E_PERMISSION_ALREADY_IN_ROLE: u64 = 204;

// ============================================================================
// Structs
// ============================================================================

/// One-time witness for OLAC Roles
public struct OLAC_ROLES has drop {}

/// Role tanımı - Her role bir namespace'e aittir
public struct RoleObject has key {
    id: UID,
    /// Namespace ID (hangi projeye ait olduğunu belirtir)
    namespace_id: u64,
    /// Role ID'si (namespace içinde unique)
    role_id: u64,
    /// Role adı
    name: vector<u8>,
    /// Role açıklaması
    description: vector<u8>,
    /// Bu role'e atanmış permission ID'leri
    permissions: vector<u64>,
}

/// Role Storage - Tüm role objelerini tutar
/// Key: (namespace_id, role_id) -> RoleObject ID
public struct RoleStorage has key {
    id: UID,
    /// Namespace ve role ID'lerini RoleObject ID'ye map eden tablo
    /// Key format: namespace_id || role_id (concatenated)
    roles: Table<u128, ID>,
}

// ============================================================================
// Events
// ============================================================================

/// Role oluşturulduğunda emit edilen event
public struct RoleCreatedEvent has copy, drop {
    namespace_id: u64,
    role_id: u64,
    name: vector<u8>,
}

/// Role'e permission eklendiğinde emit edilen event
public struct PermissionAddedToRoleEvent has copy, drop {
    namespace_id: u64,
    role_id: u64,
    permission_id: u64,
}

/// Role'den permission çıkarıldığında emit edilen event
public struct PermissionRemovedFromRoleEvent has copy, drop {
    namespace_id: u64,
    role_id: u64,
    permission_id: u64,
}

// ============================================================================
// Public API - Initialization
// ============================================================================

/// Role Storage'ı initialize eder
fun init(_witness: OLAC_ROLES, ctx: &mut TxContext) {
    let storage = RoleStorage {
        id: object::new(ctx),
        roles: table::new(ctx),
    };
    
    transfer::share_object(storage);
}

// ============================================================================
// Public API - Role Management
// ============================================================================

/// Yeni bir role oluşturur
/// 
/// # Arguments
/// * `project` - ProjectRecord referansı (namespace ve authorization için)
/// * `storage` - RoleStorage shared object
/// * `role_id` - Role ID'si (namespace içinde unique)
/// * `name` - Role adı
/// * `description` - Role açıklaması
/// * `ctx` - Transaction context
/// 
/// # Aborts
/// * E_UNAUTHORIZED - Çağıran adres proje sahibi değil
/// * E_ROLE_ALREADY_EXISTS - Aynı namespace'de aynı ID'li role zaten var
public fun create_role(
    project: &ProjectRecord,
    storage: &mut RoleStorage,
    role_id: u64,
    name: vector<u8>,
    description: vector<u8>,
    ctx: &mut TxContext,
) {
    // Sadece proje sahibi role oluşturabilir
    assert!(olac_registry::owner(project) == tx_context::sender(ctx), E_UNAUTHORIZED);
    
    let namespace_id = olac_registry::namespace_id(project);
    let key = make_key(namespace_id, role_id);
    
    // Aynı namespace'de aynı ID'li role zaten var mı?
    assert!(!table::contains(&storage.roles, key), E_ROLE_ALREADY_EXISTS);
    
    let role = RoleObject {
        id: object::new(ctx),
        namespace_id,
        role_id,
        name,
        description,
        permissions: vector::empty(),
    };
    
    let role_id_obj = object::id(&role);
    table::add(&mut storage.roles, key, role_id_obj);
    
    event::emit(RoleCreatedEvent {
        namespace_id,
        role_id,
        name: role.name,
    });
    
    // Role'ü proje sahibine transfer et
    transfer::transfer(role, olac_registry::owner(project));
}

/// Role'e permission ekler
/// view
/// # Arguments
/// * `project` - ProjectRecord referansı
/// * `storage` - RoleStorage
/// * `role` - RoleObject (owned)
/// * `permission_id` - Eklenecek permission ID'si
/// * `ctx` - Transaction context
/// 
/// # Aborts
/// * E_UNAUTHORIZED - Çağıran adres proje sahibi değil
/// * E_PERMISSION_ALREADY_IN_ROLE - Permission zaten role'de var
public fun add_permission_to_role(
    project: &ProjectRecord,
    _storage: &mut RoleStorage,
    role: &mut RoleObject,
    permission_id: u64,
    ctx: &TxContext,
) {
    // Sadece proje sahibi permission ekleyebilir
    assert!(olac_registry::owner(project) == tx_context::sender(ctx), E_UNAUTHORIZED);
    
    // Namespace kontrolü
    assert!(olac_registry::namespace_id(project) == role.namespace_id, E_UNAUTHORIZED);
    
    // Permission zaten role'de var mı?
    let len = vector::length(&role.permissions);
    let mut i = 0;
    let mut found = false;
    while (i < len) {
        if (*vector::borrow(&role.permissions, i) == permission_id) {
            found = true;
            break
        };
        i = i + 1;
    };
    assert!(!found, E_PERMISSION_ALREADY_IN_ROLE);
    
    vector::push_back(&mut role.permissions, permission_id);
    
    event::emit(PermissionAddedToRoleEvent {
        namespace_id: role.namespace_id,
        role_id: role.role_id,
        permission_id,
    });
}

/// Role'den permission çıkarır
/// 
/// # Arguments
/// * `project` - ProjectRecord referansı
/// * `storage` - RoleStorage
/// * `role` - RoleObject (owned)
/// * `permission_id` - Çıkarılacak permission ID'si
/// * `ctx` - Transaction context
/// 
/// # Aborts
/// * E_UNAUTHORIZED - Çağıran adres proje sahibi değil
/// * E_PERMISSION_NOT_IN_ROLE - Permission role'de yok
public fun remove_permission_from_role(
    project: &ProjectRecord,
    _storage: &mut RoleStorage,
    role: &mut RoleObject,
    permission_id: u64,
    ctx: &TxContext,
) {
    // Sadece proje sahibi permission çıkarabilir
    assert!(olac_registry::owner(project) == tx_context::sender(ctx), E_UNAUTHORIZED);
    
    // Namespace kontrolü
    assert!(olac_registry::namespace_id(project) == role.namespace_id, E_UNAUTHORIZED);
    
    // Permission role'de var mı?
    // Permission'ı bul ve çıkar
    let len = vector::length(&role.permissions);
    let mut i = 0;
    let mut found = false;
    while (i < len) {
        if (*vector::borrow(&role.permissions, i) == permission_id) {
            found = true;
            break
        };
        i = i + 1;
    };
    assert!(found, E_PERMISSION_NOT_IN_ROLE);
    
    // Swap ile son elemana taşı ve pop_back ile çıkar
    let last_idx = len - 1;
    vector::swap(&mut role.permissions, i, last_idx);
    vector::pop_back(&mut role.permissions);
    
    event::emit(PermissionRemovedFromRoleEvent {
        namespace_id: role.namespace_id,
        role_id: role.role_id,
        permission_id,
    });
}

// ============================================================================
// Public View Functions
// ============================================================================

/// Role'ün belirli bir permission'a sahip olup olmadığını kontrol eder
public fun has_permission(role: &RoleObject, permission_id: u64): bool {
    let len = vector::length(&role.permissions);
    let mut i = 0;
    while (i < len) {
        if (*vector::borrow(&role.permissions, i) == permission_id) {
            return true
        };
        i = i + 1;
    };
    false
}

/// Role'ün namespace ID'sini döndürür
public fun namespace_id(role: &RoleObject): u64 {
    role.namespace_id
}

/// Role'ün ID'sini döndürür
public fun role_id(role: &RoleObject): u64 {
    role.role_id
}

/// Role'ün adını döndürür
public fun name(role: &RoleObject): vector<u8> {
    role.name
}

/// Role'ün açıklamasını döndürür
public fun description(role: &RoleObject): vector<u8> {
    role.description
}

/// Role'ün tüm permission ID'lerini döndürür
public fun permissions(role: &RoleObject): &vector<u64> {
    &role.permissions
}

/// Role'ün var olup olmadığını kontrol eder
public fun role_exists(
    storage: &RoleStorage,
    namespace_id: u64,
    role_id: u64,
): bool {
    let key = make_key(namespace_id, role_id);
    table::contains(&storage.roles, key)
}

/// Role'ün ID'sini döndürür (storage'dan)
public fun get_role_id(
    storage: &RoleStorage,
    namespace_id: u64,
    role_id: u64,
): ID {
    let key = make_key(namespace_id, role_id);
    assert!(table::contains(&storage.roles, key), E_ROLE_NOT_FOUND);
    *table::borrow(&storage.roles, key)
}

// ============================================================================
// Helper Functions
// ============================================================================

/// Namespace ID ve role ID'yi birleştirerek unique key oluşturur
/// Key format: namespace_id (64 bit) || role_id (64 bit) = 128 bit
fun make_key(namespace_id: u64, role_id: u64): u128 {
    let namespace_128 = (namespace_id as u128);
    let role_128 = (role_id as u128);
    (namespace_128 << 64) | role_128
}

// ============================================================================
// Test Helpers
// ============================================================================

#[test_only]
public fun init_for_testing(ctx: &mut TxContext) {
    init(OLAC_ROLES {}, ctx);
}

#[test_only]
public fun new_empty_storage_for_test(ctx: &mut TxContext): RoleStorage {
    RoleStorage {
        id: object::new(ctx),
        roles: table::new(ctx),
    }
}

}
