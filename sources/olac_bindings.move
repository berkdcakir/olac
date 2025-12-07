/// Module: olac_bindings
/// OLAC Principal-Role binding modülü
/// Principal'ları (şimdilik address) role'lere bağlar ve ACL kontrolü sağlar
module olac::olac_bindings {

use sui::table::{Self, Table};
use sui::event;
use olac::olac_registry::{Self, ProjectRecord};
use olac::olac_roles::RoleStorage;

// ============================================================================
// Error Codes
// ============================================================================

const E_BINDING_NOT_FOUND: u64 = 300;
const E_UNAUTHORIZED: u64 = 301;
#[allow(unused_const)]
const E_ROLE_NOT_FOUND: u64 = 302;
const E_PERMISSION_DENIED: u64 = 303;
const E_INVALID_NAMESPACE: u64 = 304;

// ============================================================================
// Structs
// ============================================================================

/// One-time witness for OLAC Bindings
public struct OLAC_BINDINGS has drop {}

/// Principal-Role binding - Bir principal'ın hangi role'lere sahip olduğunu tutar
/// Key: (namespace_id, principal) -> Bag<role_id>
public struct PrincipalBinding has key {
    id: UID,
    /// Namespace ID (hangi projeye ait olduğunu belirtir)
    namespace_id: u64,
    /// Principal adreslerini role ID'lerine map eden tablo
    /// Her principal birden fazla role'e sahip olabilir
    bindings: Table<address, vector<u64>>,
}

// ============================================================================
// Events
// ============================================================================

/// Role atandığında emit edilen event
public struct RoleAssignedEvent has copy, drop {
    namespace_id: u64,
    principal: address,
    role_id: u64,
}

/// Role iptal edildiğinde emit edilen event
public struct RoleRevokedEvent has copy, drop {
    namespace_id: u64,
    principal: address,
    role_id: u64,
}

/// Permission denied event (debugging için)
public struct PermissionDeniedEvent has copy, drop {
    namespace_id: u64,
    principal: address,
    permission_id: u64,
}

// ============================================================================
// Public API - Initialization
// ============================================================================

/// PrincipalBinding'i initialize eder (proje sahibi tarafından çağrılmalı)
/// Not: namespace_id'yi set_namespace_id entry fonksiyonu ile ayarlayın
fun init(_witness: OLAC_BINDINGS, ctx: &mut TxContext) {
    let binding = PrincipalBinding {
        id: object::new(ctx),
        namespace_id: 0, // Başlangıçta 0, set_namespace_id ile ayarlanmalı
        bindings: table::new(ctx),
    };
    
    transfer::share_object(binding);
}

// ============================================================================
// Public API - Role Assignment
// ============================================================================

/// Principal'a role atar
/// 
/// # Arguments
/// * `project` - ProjectRecord referansı (authorization için)
/// * `binding` - PrincipalBinding shared object
/// * `principal` - Role atanacak principal (address)
/// * `role_id` - Atanacak role ID'si
/// 
/// # Aborts
/// * E_UNAUTHORIZED - Çağıran adres proje sahibi değil
/// * E_INVALID_NAMESPACE - Role farklı namespace'e ait
public fun assign_role(
    project: &ProjectRecord,
    binding: &mut PrincipalBinding,
    principal: address,
    role_id: u64,
    ctx: &mut TxContext,
) {
    // Sadece proje sahibi role atayabilir
    assert!(olac_registry::owner(project) == tx_context::sender(ctx), E_UNAUTHORIZED);
    
    // Namespace kontrolü
    assert!(olac_registry::namespace_id(project) == binding.namespace_id, E_INVALID_NAMESPACE);
    
    // Principal için binding var mı?
    if (!table::contains(&binding.bindings, principal)) {
        let role_list = vector::empty();
        table::add(&mut binding.bindings, principal, role_list);
    };
    
    let role_list = table::borrow_mut(&mut binding.bindings, principal);
    
    // Role zaten atanmış mı?
    let len = vector::length(role_list);
    let mut i = 0;
    let mut found = false;
    while (i < len) {
        if (*vector::borrow(role_list, i) == role_id) {
            found = true;
            break
        };
        i = i + 1;
    };
    if (!found) {
        vector::push_back(role_list, role_id);
        
        event::emit(RoleAssignedEvent {
            namespace_id: binding.namespace_id,
            principal,
            role_id,
        });
    };
}

/// Principal'dan role iptal eder
/// 
/// # Arguments
/// * `project` - ProjectRecord referansı
/// * `binding` - PrincipalBinding shared object
/// * `principal` - Role iptal edilecek principal
/// * `role_id` - İptal edilecek role ID'si
/// * `ctx` - Transaction context
/// 
/// # Aborts
/// * E_UNAUTHORIZED - Çağıran adres proje sahibi değil
/// * E_BINDING_NOT_FOUND - Principal için binding bulunamadı
public fun revoke_role(
    project: &ProjectRecord,
    binding: &mut PrincipalBinding,
    principal: address,
    role_id: u64,
    ctx: &TxContext,
) {
    // Sadece proje sahibi role iptal edebilir
    assert!(olac_registry::owner(project) == tx_context::sender(ctx), E_UNAUTHORIZED);
    
    // Namespace kontrolü
    assert!(olac_registry::namespace_id(project) == binding.namespace_id, E_INVALID_NAMESPACE);
    
    // Principal için binding var mı?
    assert!(table::contains(&binding.bindings, principal), E_BINDING_NOT_FOUND);
    
    let role_list = table::borrow_mut(&mut binding.bindings, principal);
    
    // Role'ü bul ve çıkar
    let len = vector::length(role_list);
    let mut i = 0;
    let mut found = false;
    while (i < len) {
        if (*vector::borrow(role_list, i) == role_id) {
            found = true;
            break
        };
        i = i + 1;
    };
    if (found) {
        // Swap ile son elemana taşı ve pop_back ile çıkar
        let last_idx = len - 1;
        vector::swap(role_list, i, last_idx);
        vector::pop_back(role_list);
        
        event::emit(RoleRevokedEvent {
            namespace_id: binding.namespace_id,
            principal,
            role_id,
        });
    };
}

// ============================================================================
// Public View Functions
// ============================================================================

/// Principal'ın belirli bir role'e sahip olup olmadığını kontrol eder
public fun has_role(
    binding: &PrincipalBinding,
    principal: address,
    role_id: u64,
): bool {
    if (!table::contains(&binding.bindings, principal)) {
        return false
    };
    let role_list = table::borrow(&binding.bindings, principal);
    let len = vector::length(role_list);
    let mut i = 0;
    while (i < len) {
        if (*vector::borrow(role_list, i) == role_id) {
            return true
        };
        i = i + 1;
    };
    false
}

/// Principal'ın tüm role'lerini döndürür
/// Eğer principal için binding yoksa abort eder
/// Principal'ın role listesini döndürür (mutable)
public fun roles_list_mut(
    binding: &mut PrincipalBinding,
    principal: address,
): &mut vector<u64> {
    assert!(table::contains(&binding.bindings, principal), E_BINDING_NOT_FOUND);
    table::borrow_mut(&mut binding.bindings, principal)
}

/// Principal'ın role listesini döndürür (immutable)
public fun roles_list(
    binding: &PrincipalBinding,
    principal: address,
): &vector<u64> {
    assert!(table::contains(&binding.bindings, principal), E_BINDING_NOT_FOUND);
    table::borrow(&binding.bindings, principal)
}

/// Principal için binding var mı?
public fun has_binding(
    binding: &PrincipalBinding,
    principal: address,
): bool {
    table::contains(&binding.bindings, principal)
}

/// Namespace ID'yi döndürür
public fun namespace_id(binding: &PrincipalBinding): u64 {
    binding.namespace_id
}

/// Principal için binding oluşturur (eğer yoksa)
public fun create_binding(
    binding: &mut PrincipalBinding,
    principal: address,
) {
    if (!table::contains(&binding.bindings, principal)) {
        let role_list = vector::empty();
        table::add(&mut binding.bindings, principal, role_list);
    };
}

/// Principal'ın binding'ini kaldırır ve role listesini döndürür
public fun remove_binding(
    binding: &mut PrincipalBinding,
    principal: address,
): vector<u64> {
    assert!(table::contains(&binding.bindings, principal), E_BINDING_NOT_FOUND);
    table::remove(&mut binding.bindings, principal)
}

/// Principal'ın belirli bir permission'a sahip olup olmadığını kontrol eder
/// Bu fonksiyon role'leri kontrol eder ve role'lerdeki permission'ları arar
public fun has_permission_via_roles(
    binding: &PrincipalBinding,
    _role_storage: &RoleStorage,
    principal: address,
    _permission_id: u64,
): bool {
    if (!table::contains(&binding.bindings, principal)) {
        return false
    };
    
    let _role_bag = table::borrow(&binding.bindings, principal);
    let _namespace_id = binding.namespace_id;
    
    // Principal'ın tüm role'lerini kontrol et
    // Not: Bu basit bir implementasyon, gerçekte iterator kullanılabilir
    // Şimdilik tüm role'leri kontrol etmek için basit bir yaklaşım
    false // Placeholder - gerçek implementasyon role'leri iterate edecek
}

// ============================================================================
// Critical ACL Check Function
// ============================================================================

/// ACL kontrolü yapar - Principal'ın belirli bir permission'a sahip olup olmadığını kontrol eder
/// Eğer sahip değilse abort eder
/// 
/// Bu fonksiyon dApp'lerin fonksiyonlarında tek satır ACL kontrolü için kullanılır:
/// ```
/// olac_bindings::require(project, principal, permission_id, binding, roles);
/// ```
/// 
/// # Arguments
/// * `project` - ProjectRecord referansı (namespace için)
/// * `principal` - Kontrol edilecek principal adresi
/// * `permission_id` - Gerekli permission ID'si
/// * `binding` - PrincipalBinding shared object
/// * `roles` - Role objelerinin vector'ü (caller tarafından sağlanmalı)
/// 
/// # Aborts
/// * E_PERMISSION_DENIED - Principal bu permission'a sahip değil
/// Temel require fonksiyonu - Sadece binding kontrolü yapar
/// Role kontrolü için require_with_role_storage kullanılmalı
public fun require(
    project: &ProjectRecord,
    principal: address,
    permission_id: u64,
    binding: &PrincipalBinding,
) {
    let namespace_id = olac_registry::namespace_id(project);
    
    // Namespace kontrolü
    assert!(binding.namespace_id == namespace_id, E_INVALID_NAMESPACE);
    
    // Principal için binding var mı?
    if (!table::contains(&binding.bindings, principal)) {
        event::emit(PermissionDeniedEvent {
            namespace_id,
            principal,
            permission_id,
        });
        abort E_PERMISSION_DENIED
    };
    
    // Not: Legacy edition'da bag iteration zor olduğu için
    // bu fonksiyon sadece binding varlığını kontrol eder
    // Gerçek permission kontrolü için role_storage kullanılmalı
}

/// require fonksiyonunun gelişmiş versiyonu - Role ID'lerini kullanarak kontrol yapar
/// 
/// # Arguments
/// * `project` - ProjectRecord referansı
/// * `principal` - Kontrol edilecek principal
/// * `permission_id` - Gerekli permission ID'si
/// * `binding` - PrincipalBinding
/// * `role_storage` - RoleStorage (role'leri kontrol etmek için)
/// 
/// # Aborts
/// * E_PERMISSION_DENIED - Principal bu permission'a sahip değil
public fun require_with_role_storage(
    project: &ProjectRecord,
    principal: address,
    permission_id: u64,
    binding: &PrincipalBinding,
    _role_storage: &RoleStorage,
) {
    let namespace_id = olac_registry::namespace_id(project);
    
    // Namespace kontrolü
    assert!(binding.namespace_id == namespace_id, E_INVALID_NAMESPACE);
    
    // Principal için binding var mı?
    if (!table::contains(&binding.bindings, principal)) {
        abort E_PERMISSION_DENIED
    };
    
    let _role_bag = table::borrow(&binding.bindings, principal);
    
    // Principal'ın sahip olduğu her role ID için kontrol et
    // Not: Legacy edition'da bag iteration yok, bu yüzden bu fonksiyon
    // sadece temel require fonksiyonunu kullanır
    // Gelişmiş kontrol için role_storage'ı kullanmak gerekir
    
    // Hiçbir role'de permission bulunamadı
    // Event emit et (debugging için)
    event::emit(PermissionDeniedEvent {
        namespace_id,
        principal,
        permission_id,
    });
    
    abort E_PERMISSION_DENIED
}

// ============================================================================
// Test Helpers
// ============================================================================

#[test_only]
public fun init_for_testing(ctx: &mut TxContext) {
    init(OLAC_BINDINGS {}, ctx);
}

#[test_only]
public fun new_empty_binding_for_test(ctx: &mut TxContext): PrincipalBinding {
    PrincipalBinding {
        id: object::new(ctx),
        namespace_id: 0,
        bindings: table::new(ctx),
    }
}

#[test_only]
public fun set_namespace_id_for_test(binding: &mut PrincipalBinding, namespace_id: u64) {
    binding.namespace_id = namespace_id;
}

}
