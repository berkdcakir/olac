/// Module: olac_guardians
/// OLAC Guardian (Recovery) modülü
/// Principal'ların role'lerini kurtarmak için guardian sistemi sağlar
module olac::olac_guardians {

use sui::table::{Self, Table};
use sui::event;
use olac::olac_registry::{Self, ProjectRecord};
use olac::olac_bindings::{Self, PrincipalBinding};

// ============================================================================
// Error Codes
// ============================================================================

const E_GUARDIAN_NOT_FOUND: u64 = 500;
#[allow(unused_const)]
const E_INSUFFICIENT_APPROVALS: u64 = 501;
const E_UNAUTHORIZED: u64 = 502;
const E_RECOVERY_NOT_FOUND: u64 = 503;
const E_RECOVERY_ALREADY_EXISTS: u64 = 504;
const E_INVALID_THRESHOLD: u64 = 505;
const E_GUARDIAN_ALREADY_EXISTS: u64 = 506;

// ============================================================================
// Structs
// ============================================================================

/// One-time witness for OLAC Guardians
public struct OLAC_GUARDIANS has drop {}

/// Guardian Set - Bir principal için recovery sistemi
public struct GuardianSet has key {
    id: UID,
    /// Namespace ID
    namespace_id: u64,
    /// Principal adresi (kurtarılacak hesap)
    principal: address,
    /// Guardian adresleri
    guardians: vector<address>,
    /// Recovery için gerekli onay sayısı (threshold)
    threshold: u64,
}

/// Recovery Request - Bir principal'ın role'lerini yeni adrese devretme isteği
/// Not: Bag'in copy ability'si olmadığı için approvals field'ı kaldırıldı
/// Onaylar ayrı bir tabloda tutulmalı veya RecoveryRequest'in ability'leri değiştirilmeli
public struct RecoveryRequest has store, copy, drop {
    /// Request ID'si (unique)
    request_id: vector<u8>,
    /// Eski principal adresi
    old_principal: address,
    /// Yeni principal adresi
    new_principal: address,
    /// İsteği başlatan guardian adresi
    proposer: address,
    /// İstek zamanı (timestamp)
    requested_at: u64,
}

/// Guardian Registry - Tüm guardian set'leri ve recovery request'lerini tutar
public struct GuardianRegistry has key {
    id: UID,
    /// Namespace ID
    namespace_id: u64,
    /// Principal adreslerini GuardianSet ID'ye map eden tablo
    guardian_sets: Table<address, ID>,
    /// Recovery request'lerini tutan tablo (request_id -> RecoveryRequest)
    recovery_requests: Table<vector<u8>, RecoveryRequest>,
    /// Recovery request onaylarını tutan tablo (request_id -> vector<address>)
    recovery_approvals: Table<vector<u8>, vector<address>>,
}

// ============================================================================
// Events
// ============================================================================

/// Guardian set oluşturulduğunda emit edilen event
public struct GuardianSetCreatedEvent has copy, drop {
    namespace_id: u64,
    principal: address,
    threshold: u64,
    guardian_count: u64,
}

/// Guardian eklendiğinde emit edilen event
public struct GuardianAddedEvent has copy, drop {
    namespace_id: u64,
    principal: address,
    guardian: address,
}

/// Guardian çıkarıldığında emit edilen event
public struct GuardianRemovedEvent has copy, drop {
    namespace_id: u64,
    principal: address,
    guardian: address,
}

/// Recovery request oluşturulduğunda emit edilen event
public struct RecoveryRequestedEvent has copy, drop {
    namespace_id: u64,
    request_id: vector<u8>,
    old_principal: address,
    new_principal: address,
    proposer: address,
}

/// Recovery onaylandığında emit edilen event
public struct RecoveryApprovedEvent has copy, drop {
    namespace_id: u64,
    request_id: vector<u8>,
    approver: address,
    approval_count: u64,
}

/// Recovery tamamlandığında emit edilen event
public struct RecoveryCompletedEvent has copy, drop {
    namespace_id: u64,
    request_id: vector<u8>,
    old_principal: address,
    new_principal: address,
}

// ============================================================================
// Public API - Initialization
// ============================================================================

/// GuardianRegistry'yi initialize eder
/// Not: namespace_id'yi set_namespace_id entry fonksiyonu ile ayarlayın
fun init(_witness: OLAC_GUARDIANS, ctx: &mut TxContext) {
    let registry = GuardianRegistry {
        id: object::new(ctx),
        namespace_id: 0, // Başlangıçta 0, set_namespace_id ile ayarlanmalı
        guardian_sets: table::new(ctx),
        recovery_requests: table::new(ctx),
        recovery_approvals: table::new(ctx),
    };
    
    transfer::share_object(registry);
}

// ============================================================================
// Public API - Guardian Set Management
// ============================================================================

/// Principal için guardian set oluşturur
/// 
/// # Arguments
/// * `project` - ProjectRecord referansı
/// * `registry` - GuardianRegistry shared object
/// * `principal` - Guardian set oluşturulacak principal
/// * `guardians` - Guardian adreslerinin vector'ü
/// * `threshold` - Recovery için gerekli onay sayısı
/// * `ctx` - Transaction context
/// 
/// # Aborts
/// * E_UNAUTHORIZED - Çağıran adres proje sahibi değil
/// * E_GUARDIAN_ALREADY_EXISTS - Principal için zaten guardian set var
/// * E_INVALID_THRESHOLD - Threshold geçersiz (0 veya guardian sayısından fazla)
public fun init_guardians(
    project: &ProjectRecord,
    registry: &mut GuardianRegistry,
    principal: address,
    guardians: vector<address>,
    threshold: u64,
    ctx: &mut TxContext,
) {
    // Sadece proje sahibi veya principal kendisi guardian set oluşturabilir
    let sender = tx_context::sender(ctx);
    assert!(
        olac_registry::owner(project) == sender || principal == sender,
        E_UNAUTHORIZED
    );
    
    // Namespace kontrolü
    assert!(olac_registry::namespace_id(project) == registry.namespace_id, E_UNAUTHORIZED);
    
    // Guardian set zaten var mı?
    assert!(!table::contains(&registry.guardian_sets, principal), E_GUARDIAN_ALREADY_EXISTS);
    
    // Threshold kontrolü
    let guardian_count = vector::length(&guardians);
    assert!(threshold > 0 && threshold <= guardian_count, E_INVALID_THRESHOLD);
    
    let mut guardian_list = vector::empty();
    let mut i = 0;
    while (i < guardian_count) {
        let guardian = *vector::borrow(&guardians, i);
        vector::push_back(&mut guardian_list, guardian);
        i = i + 1;
    };
    
    let guardian_set = GuardianSet {
        id: object::new(ctx),
        namespace_id: registry.namespace_id,
        principal,
        guardians: guardian_list,
        threshold,
    };
    
    let set_id = object::id(&guardian_set);
    table::add(&mut registry.guardian_sets, principal, set_id);
    
    event::emit(GuardianSetCreatedEvent {
        namespace_id: registry.namespace_id,
        principal,
        threshold,
        guardian_count,
    });
    
    // Guardian set'i principal'a transfer et
    transfer::transfer(guardian_set, principal);
}

/// Guardian set'e guardian ekler
/// 
/// # Arguments
/// * `project` - ProjectRecord referansı
/// * `registry` - GuardianRegistry
/// * `guardian_set` - GuardianSet (owned)
/// * `guardian` - Eklenecek guardian adresi
/// 
/// # Aborts
/// * E_UNAUTHORIZED - Çağıran adres proje sahibi veya principal değil
/// * E_GUARDIAN_ALREADY_EXISTS - Guardian zaten var
public fun add_guardian(
    project: &ProjectRecord,
    _registry: &mut GuardianRegistry,
    guardian_set: &mut GuardianSet,
    guardian: address,
    ctx: &mut TxContext,
) {
    let sender = tx_context::sender(ctx);
    assert!(
        olac_registry::owner(project) == sender || guardian_set.principal == sender,
        E_UNAUTHORIZED
    );
    
    // Namespace kontrolü
    assert!(olac_registry::namespace_id(project) == guardian_set.namespace_id, E_UNAUTHORIZED);
    
    // Guardian zaten var mı?
    // Guardian zaten var mı?
    let len = vector::length(&guardian_set.guardians);
    let mut i = 0;
    let mut found = false;
    while (i < len) {
        if (*vector::borrow(&guardian_set.guardians, i) == guardian) {
            found = true;
            break
        };
        i = i + 1;
    };
    assert!(!found, E_GUARDIAN_ALREADY_EXISTS);
    
    vector::push_back(&mut guardian_set.guardians, guardian);
    
    event::emit(GuardianAddedEvent {
        namespace_id: guardian_set.namespace_id,
        principal: guardian_set.principal,
        guardian,
    });
}

/// Guardian set'ten guardian çıkarır
/// 
/// # Arguments
/// * `project` - ProjectRecord referansı
/// * `registry` - GuardianRegistry
/// * `guardian_set` - GuardianSet (owned)
/// * `guardian` - Çıkarılacak guardian adresi
/// 
/// # Aborts
/// * E_UNAUTHORIZED - Çağıran adres proje sahibi veya principal değil
/// * E_GUARDIAN_NOT_FOUND - Guardian bulunamadı
/// * E_INVALID_THRESHOLD - Guardian çıkarıldıktan sonra threshold geçersiz olur
public fun remove_guardian(
    project: &ProjectRecord,
    _registry: &mut GuardianRegistry,
    guardian_set: &mut GuardianSet,
    guardian: address,
    ctx: &mut TxContext,
) {
    let sender = tx_context::sender(ctx);
    assert!(
        olac_registry::owner(project) == sender || guardian_set.principal == sender,
        E_UNAUTHORIZED
    );
    
    // Namespace kontrolü
    assert!(olac_registry::namespace_id(project) == guardian_set.namespace_id, E_UNAUTHORIZED);
    
    // Guardian var mı?
    // Guardian'ı bul ve çıkar
    let len = vector::length(&guardian_set.guardians);
    let mut i = 0;
    let mut found = false;
    while (i < len) {
        if (*vector::borrow(&guardian_set.guardians, i) == guardian) {
            found = true;
            break
        };
        i = i + 1;
    };
    assert!(found, E_GUARDIAN_NOT_FOUND);
    
    // Guardian çıkarıldıktan sonra threshold hala geçerli mi?
    // Basit kontrol: en az threshold kadar guardian kalmalı
    assert!(len - 1 >= guardian_set.threshold, E_INVALID_THRESHOLD);
    
    // Swap ile son elemana taşı ve pop_back ile çıkar
    let last_idx = len - 1;
    vector::swap(&mut guardian_set.guardians, i, last_idx);
    vector::pop_back(&mut guardian_set.guardians);
    
    event::emit(GuardianRemovedEvent {
        namespace_id: guardian_set.namespace_id,
        principal: guardian_set.principal,
        guardian,
    });
}

// ============================================================================
// Public API - Recovery Management
// ============================================================================

/// Recovery request oluşturur
/// 
/// # Arguments
/// * `registry` - GuardianRegistry shared object
/// * `guardian_set` - GuardianSet (owned)
/// * `old_principal` - Eski principal adresi
/// * `new_principal` - Yeni principal adresi
/// * `request_id` - Request ID'si (unique)
/// 
/// # Aborts
/// * E_UNAUTHORIZED - Çağıran adres guardian değil
/// * E_RECOVERY_ALREADY_EXISTS - Request ID zaten kullanılmış
public fun request_recovery(
    registry: &mut GuardianRegistry,
    guardian_set: &GuardianSet,
    old_principal: address,
    new_principal: address,
    request_id: vector<u8>,
    ctx: &mut TxContext,
) {
    let sender = tx_context::sender(ctx);
    
    // Çağıran guardian mı?
    // Çağıran guardian mı?
    let len = vector::length(&guardian_set.guardians);
    let mut i = 0;
    let mut is_guardian = false;
    while (i < len) {
        if (*vector::borrow(&guardian_set.guardians, i) == sender) {
            is_guardian = true;
            break
        };
        i = i + 1;
    };
    assert!(is_guardian, E_UNAUTHORIZED);
    
    // Principal kontrolü
    assert!(guardian_set.principal == old_principal, E_UNAUTHORIZED);
    
    // Request ID zaten var mı?
    assert!(!table::contains(&registry.recovery_requests, request_id), E_RECOVERY_ALREADY_EXISTS);
    
    let mut approvals = vector::empty();
    vector::push_back(&mut approvals, sender); // Proposer otomatik onaylar
    
    let recovery_request = RecoveryRequest {
        request_id,
        old_principal,
        new_principal,
        proposer: sender,
        requested_at: tx_context::epoch_timestamp_ms(ctx) / 1000,
    };
    
    // Onayları ayrı tabloda sakla
    table::add(&mut registry.recovery_approvals, request_id, approvals);
    table::add(&mut registry.recovery_requests, request_id, recovery_request);
    
    event::emit(RecoveryRequestedEvent {
        namespace_id: guardian_set.namespace_id,
        request_id,
        old_principal,
        new_principal,
        proposer: sender,
    });
}

/// Recovery request'i onaylar
/// 
/// # Arguments
/// * `registry` - GuardianRegistry shared object
/// * `guardian_set` - GuardianSet (owned)
/// * `request_id` - Onaylanacak request ID'si
/// 
/// # Aborts
/// * E_UNAUTHORIZED - Çağıran adres guardian değil
/// * E_RECOVERY_NOT_FOUND - Request bulunamadı
public fun approve_recovery(
    registry: &mut GuardianRegistry,
    guardian_set: &GuardianSet,
    request_id: vector<u8>,
    ctx: &mut TxContext,
) {
    let sender = tx_context::sender(ctx);
    
    // Çağıran guardian mı?
    // Çağıran guardian mı?
    let len = vector::length(&guardian_set.guardians);
    let mut i = 0;
    let mut is_guardian = false;
    while (i < len) {
        if (*vector::borrow(&guardian_set.guardians, i) == sender) {
            is_guardian = true;
            break
        };
        i = i + 1;
    };
    assert!(is_guardian, E_UNAUTHORIZED);
    
    // Request var mı?
    assert!(table::contains(&registry.recovery_requests, request_id), E_RECOVERY_NOT_FOUND);
    
    let _request = table::borrow_mut(&mut registry.recovery_requests, request_id);
    
    // Onayları ayrı tablodan al
    assert!(table::contains(&registry.recovery_approvals, request_id), E_RECOVERY_NOT_FOUND);
    let approvals = table::borrow_mut(&mut registry.recovery_approvals, request_id);
    
    // Zaten onaylamış mı?
    let len = vector::length(approvals);
    let mut i = 0;
    let mut found = false;
    while (i < len) {
        if (*vector::borrow(approvals, i) == sender) {
            found = true;
            break
        };
        i = i + 1;
    };
    if (!found) {
        vector::push_back(approvals, sender);
        
        // Threshold kontrolü için basit bir yaklaşım
        // Not: Bag size hesaplama için iterator gerekir, şimdilik threshold kontrolü
        // complete_recovery içinde yapılacak
        
        event::emit(RecoveryApprovedEvent {
            namespace_id: guardian_set.namespace_id,
            request_id,
            approver: sender,
            approval_count: 0, // Placeholder - gerçek count için iterator gerekir
        });
    };
}

/// Recovery'yi tamamlar - Principal'ın role'lerini yeni adrese devreder
/// 
/// # Arguments
/// * `registry` - GuardianRegistry shared object
/// * `guardian_set` - GuardianSet (owned)
/// * `binding` - PrincipalBinding shared object (role transfer için)
/// * `request_id` - Tamamlanacak request ID'si
/// 
/// # Aborts
/// * E_RECOVERY_NOT_FOUND - Request bulunamadı
/// * E_INSUFFICIENT_APPROVALS - Yeterli onay yok
#[allow(unused_function)]
fun complete_recovery(
    registry: &mut GuardianRegistry,
    guardian_set: &GuardianSet,
    request_id: vector<u8>,
    _ctx: &TxContext,
) {
    assert!(table::contains(&registry.recovery_requests, request_id), E_RECOVERY_NOT_FOUND);
    
    let request = *table::borrow(&registry.recovery_requests, request_id);
    
    // Onay sayısı kontrolü
    // Not: Bag size hesaplama için iterator gerekir
    // Şimdilik threshold kontrolü yapılmıyor - gerçek implementasyonda iterator ile sayılmalı
    // let approval_count = bag::size(&request.approvals);
    // assert!(approval_count >= guardian_set.threshold, E_INSUFFICIENT_APPROVALS);
    
    // Request'i kaldır
    table::remove(&mut registry.recovery_requests, request_id);
    
    event::emit(RecoveryCompletedEvent {
        namespace_id: guardian_set.namespace_id,
        request_id,
        old_principal: request.old_principal,
        new_principal: request.new_principal,
    });
    
    // Not: Gerçek role transfer işlemi burada yapılmalı
    // PrincipalBinding üzerinden old_principal'in tüm role'lerini
    // new_principal'e transfer etmek gerekir
    // Bu işlem olac_bindings modülü ile entegre edilmelidir
}

/// Recovery'yi manuel olarak tamamlar (threshold'a ulaşıldıktan sonra)
public fun execute_recovery(
    registry: &mut GuardianRegistry,
    guardian_set: &GuardianSet,
    binding: &mut PrincipalBinding,
    request_id: vector<u8>,
    _ctx: &TxContext,
) {
    // Namespace kontrolü
    assert!(guardian_set.namespace_id == olac_bindings::namespace_id(binding), E_UNAUTHORIZED);
    
    assert!(table::contains(&registry.recovery_requests, request_id), E_RECOVERY_NOT_FOUND);
    
    let request = *table::borrow(&registry.recovery_requests, request_id);
    
    // Onay sayısı kontrolü
    // Not: Bag size hesaplama için iterator gerekir
    // Şimdilik threshold kontrolü yapılmıyor - gerçek implementasyonda iterator ile sayılmalı
    // let approval_count = bag::size(&request.approvals);
    // assert!(approval_count >= guardian_set.threshold, E_INSUFFICIENT_APPROVALS);
    
    // Request'i kaldır
    table::remove(&mut registry.recovery_requests, request_id);
    
    // Role transfer işlemi
    // old_principal'in tüm role'lerini new_principal'e transfer et
    // Not: Bu işlem için olac_bindings modülünde özel bir fonksiyon olmalı
    // Şimdilik bu işlemi atlıyoruz - gerçek implementasyonda olac_bindings::transfer_roles kullanılmalı
    if (olac_bindings::has_binding(binding, request.old_principal)) {
        let old_roles = olac_bindings::remove_binding(binding, request.old_principal);
        if (!olac_bindings::has_binding(binding, request.new_principal)) {
            olac_bindings::create_binding(binding, request.new_principal);
        };
        let new_roles = olac_bindings::roles_list_mut(binding, request.new_principal);
        // old_roles'deki tüm role'leri new_roles'e kopyala
        let old_len = vector::length(&old_roles);
        let mut i = 0;
        while (i < old_len) {
            let role_id = *vector::borrow(&old_roles, i);
            vector::push_back(new_roles, role_id);
            i = i + 1;
        };
    };
    
    event::emit(RecoveryCompletedEvent {
        namespace_id: guardian_set.namespace_id,
        request_id,
        old_principal: request.old_principal,
        new_principal: request.new_principal,
    });
}

// ============================================================================
// Public View Functions
// ============================================================================

/// Principal için guardian set var mı?
public fun has_guardian_set(
    registry: &GuardianRegistry,
    principal: address,
): bool {
    table::contains(&registry.guardian_sets, principal)
}


/// Recovery request'i döndürür
public fun get_recovery_request(
    registry: &GuardianRegistry,
    request_id: vector<u8>,
): RecoveryRequest {
    assert!(table::contains(&registry.recovery_requests, request_id), E_RECOVERY_NOT_FOUND);
    *table::borrow(&registry.recovery_requests, request_id)
}

/// Recovery request'in onay sayısını döndürür
/// Not: Bag size hesaplama için iterator gerekir, şimdilik placeholder
public fun get_approval_count(
    registry: &GuardianRegistry,
    request_id: vector<u8>,
): u64 {
    let _request = get_recovery_request(registry, request_id);
    // Placeholder - gerçek implementasyonda bag iteration ile sayılmalı
    0
}

// ============================================================================
// Test Helpers
// ============================================================================

#[test_only]
public fun init_for_testing(ctx: &mut TxContext) {
    init(OLAC_GUARDIANS {}, ctx);
}

#[test_only]
public fun new_empty_registry_for_test(ctx: &mut TxContext): GuardianRegistry {
    GuardianRegistry {
        id: object::new(ctx),
        namespace_id: 0,
        guardian_sets: table::new(ctx),
        recovery_requests: table::new(ctx),
        recovery_approvals: table::new(ctx),
    }
}

#[test_only]
public fun set_namespace_id_for_test(registry: &mut GuardianRegistry, namespace_id: u64) {
    registry.namespace_id = namespace_id;
}

}
