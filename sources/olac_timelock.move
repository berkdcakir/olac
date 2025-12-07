/// Module: olac_timelock
/// OLAC Timelock modülü
/// High-risk işlemler için gecikmeli yürütme sağlar
module olac::olac_timelock {

use sui::table::{Self, Table};
use sui::event;
use sui::clock::{Self, Clock};
use olac::olac_registry::{Self, ProjectRecord};

// ============================================================================
// Error Codes
// ============================================================================

const E_ACTION_NOT_FOUND: u64 = 400;
const E_ACTION_NOT_READY: u64 = 401;
const E_UNAUTHORIZED: u64 = 402;
const E_INVALID_DELAY: u64 = 403;
const E_ACTION_ALREADY_QUEUED: u64 = 404;

// ============================================================================
// Structs
// ============================================================================

/// One-time witness for OLAC Timelock
public struct OLAC_TIMELOCK has drop {}

/// Timelock policy - Bir permission için gecikme süresini tanımlar
public struct TimelockPolicy has store, copy, drop {
    /// Permission ID'si
    permission_id: u64,
    /// Gecikme süresi (saniye cinsinden)
    delay_seconds: u64,
}

/// Queued action - Kuyruğa alınmış işlem
public struct QueuedAction has store, copy, drop {
    /// Action ID'si (unique identifier)
    action_id: vector<u8>,
    /// Permission ID'si
    permission_id: u64,
    /// İşlemi başlatan adres
    proposer: address,
    /// Kuyruğa alınma zamanı (timestamp)
    queued_at: u64,
    /// Yürütülebilir olma zamanı (timestamp)
    executable_at: u64,
    /// Action data (işlem detayları - generic)
    action_data: vector<u8>,
}

/// Timelock Registry - Tüm timelock policy'lerini ve queued action'ları tutar
public struct TimelockRegistry has key {
    id: UID,
    /// Namespace ID
    namespace_id: u64,
    /// Permission ID'lerini TimelockPolicy'ye map eden tablo
    policies: Table<u64, TimelockPolicy>,
    /// Queued action'ları tutan tablo (action_id -> QueuedAction)
    queued_actions: Table<vector<u8>, QueuedAction>,
}

// ============================================================================
// Events
// ============================================================================

/// Action kuyruğa alındığında emit edilen event
public struct ActionQueuedEvent has copy, drop {
    namespace_id: u64,
    action_id: vector<u8>,
    permission_id: u64,
    proposer: address,
    executable_at: u64,
}

/// Action yürütüldüğünde emit edilen event
public struct ActionExecutedEvent has copy, drop {
    namespace_id: u64,
    action_id: vector<u8>,
    executor: address,
}

// ============================================================================
// Public API - Initialization
// ============================================================================

/// TimelockRegistry'yi initialize eder
/// Not: namespace_id'yi set_namespace_id entry fonksiyonu ile ayarlayın
fun init(_witness: OLAC_TIMELOCK, ctx: &mut TxContext) {
    let registry = TimelockRegistry {
        id: object::new(ctx),
        namespace_id: 0, // Başlangıçta 0, set_namespace_id ile ayarlanmalı
        policies: table::new(ctx),
        queued_actions: table::new(ctx),
    };
    
    transfer::share_object(registry);
}

// ============================================================================
// Public API - Policy Management
// ============================================================================

/// Timelock policy tanımlar
/// 
/// # Arguments
/// * `project` - ProjectRecord referansı
/// * `registry` - TimelockRegistry shared object
/// * `permission_id` - Permission ID'si
/// * `delay_seconds` - Gecikme süresi (saniye)
/// 
/// # Aborts
/// * E_UNAUTHORIZED - Çağıran adres proje sahibi değil
/// * E_INVALID_DELAY - Geçersiz gecikme süresi
public fun set_timelock_policy(
    project: &ProjectRecord,
    registry: &mut TimelockRegistry,
    permission_id: u64,
    delay_seconds: u64,
    ctx: &mut TxContext,
) {
    // Sadece proje sahibi policy tanımlayabilir
    assert!(olac_registry::owner(project) == tx_context::sender(ctx), E_UNAUTHORIZED);
    
    // Namespace kontrolü
    assert!(olac_registry::namespace_id(project) == registry.namespace_id, E_UNAUTHORIZED);
    
    // Gecikme süresi 0'dan büyük olmalı
    assert!(delay_seconds > 0, E_INVALID_DELAY);
    
    let policy = TimelockPolicy {
        permission_id,
        delay_seconds,
    };
    
    // Policy zaten var mı? Varsa güncelle, yoksa ekle
    if (table::contains(&registry.policies, permission_id)) {
        let old_policy = table::borrow_mut(&mut registry.policies, permission_id);
        *old_policy = policy;
    } else {
        table::add(&mut registry.policies, permission_id, policy);
    };
}

// ============================================================================
// Public API - Action Queueing
// ============================================================================

/// High-risk bir işlemi kuyruğa alır
/// 
/// # Arguments
/// * `project` - ProjectRecord referansı
/// * `registry` - TimelockRegistry shared object
/// * `action_id` - Action ID'si (unique)
/// * `permission_id` - Permission ID'si
/// * `action_data` - Action data
/// * `clock` - Clock object (timestamp için)
/// 
/// # Aborts
/// * E_UNAUTHORIZED - Çağıran adres proje sahibi değil
/// * E_ACTION_ALREADY_QUEUED - Action zaten kuyruğa alınmış
/// * E_ACTION_NOT_FOUND - Permission için policy bulunamadı
public fun queue_action(
    project: &ProjectRecord,
    registry: &mut TimelockRegistry,
    action_id: vector<u8>,
    permission_id: u64,
    action_data: vector<u8>,
    clock: &Clock,
    ctx: &mut TxContext,
) {
    // Namespace kontrolü
    assert!(olac_registry::namespace_id(project) == registry.namespace_id, E_UNAUTHORIZED);
    
    // Action zaten kuyruğa alınmış mı?
    assert!(!table::contains(&registry.queued_actions, action_id), E_ACTION_ALREADY_QUEUED);
    
    // Permission için policy var mı?
    assert!(table::contains(&registry.policies, permission_id), E_ACTION_NOT_FOUND);
    
    let policy = *table::borrow(&registry.policies, permission_id);
    let current_timestamp = clock::timestamp_ms(clock);
    let queued_at = current_timestamp / 1000; // ms'den saniyeye çevir
    let executable_at = queued_at + policy.delay_seconds;
    
    let queued_action = QueuedAction {
        action_id,
        permission_id,
        proposer: tx_context::sender(ctx),
        queued_at,
        executable_at,
        action_data,
    };
    
    table::add(&mut registry.queued_actions, queued_action.action_id, queued_action);
    
    event::emit(ActionQueuedEvent {
        namespace_id: registry.namespace_id,
        action_id: queued_action.action_id,
        permission_id,
        proposer: queued_action.proposer,
        executable_at,
    });
}

// ============================================================================
// Public API - Action Execution
// ============================================================================

/// Kuyruğa alınmış bir işlemi yürütür (eğer gecikme süresi dolmuşsa)
/// 
/// # Arguments
/// * `registry` - TimelockRegistry shared object
/// * `action_id` - Yürütülecek action ID'si
/// * `clock` - Clock object (timestamp kontrolü için)
/// * `ctx` - Transaction context
/// 
/// # Aborts
/// * E_ACTION_NOT_FOUND - Action bulunamadı
/// * E_ACTION_NOT_READY - Action henüz yürütülebilir değil (gecikme süresi dolmamış)
/// 
/// # Note
/// Bu fonksiyon sadece action'ı kuyruktan çıkarır ve event emit eder.
/// Gerçek işlem mantığı dApp tarafından implement edilmelidir.
public fun execute_action(
    registry: &mut TimelockRegistry,
    action_id: vector<u8>,
    clock: &Clock,
    ctx: &TxContext,
) {
    // Action var mı?
    assert!(table::contains(&registry.queued_actions, action_id), E_ACTION_NOT_FOUND);
    
    let action = *table::borrow(&registry.queued_actions, action_id);
    
    // Gecikme süresi dolmuş mu?
    let current_timestamp = clock::timestamp_ms(clock);
    let current_seconds = current_timestamp / 1000;
    assert!(current_seconds >= action.executable_at, E_ACTION_NOT_READY);
    
    // Action'ı kuyruktan çıkar
    table::remove(&mut registry.queued_actions, action_id);
    
    event::emit(ActionExecutedEvent {
        namespace_id: registry.namespace_id,
        action_id,
        executor: tx_context::sender(ctx),
    });
    
    // Not: Gerçek işlem mantığı burada değil, dApp tarafından implement edilmelidir
    // Bu fonksiyon sadece timelock pattern'ini gösterir
}

// ============================================================================
// Public View Functions
// ============================================================================

/// Action'ın yürütülebilir olup olmadığını kontrol eder
public fun is_action_ready(
    registry: &TimelockRegistry,
    action_id: vector<u8>,
    clock: &Clock,
): bool {
    if (!table::contains(&registry.queued_actions, action_id)) {
        return false
    };
    
    let action = *table::borrow(&registry.queued_actions, action_id);
    let current_timestamp = clock::timestamp_ms(clock);
    let current_seconds = current_timestamp / 1000;
    
    current_seconds >= action.executable_at
}

/// Queued action'ı döndürür
public fun get_queued_action(
    registry: &TimelockRegistry,
    action_id: vector<u8>,
): QueuedAction {
    assert!(table::contains(&registry.queued_actions, action_id), E_ACTION_NOT_FOUND);
    *table::borrow(&registry.queued_actions, action_id)
}

/// Permission için timelock policy var mı?
public fun has_timelock_policy(
    registry: &TimelockRegistry,
    permission_id: u64,
): bool {
    table::contains(&registry.policies, permission_id)
}

/// Permission için timelock policy'yi döndürür
public fun get_timelock_policy(
    registry: &TimelockRegistry,
    permission_id: u64,
): TimelockPolicy {
    assert!(table::contains(&registry.policies, permission_id), E_ACTION_NOT_FOUND);
    *table::borrow(&registry.policies, permission_id)
}

// ============================================================================
// Test Helpers
// ============================================================================

#[test_only]
public fun init_for_testing(ctx: &mut TxContext) {
    init(OLAC_TIMELOCK {}, ctx);
}

#[test_only]
public fun new_empty_timelock_for_test(ctx: &mut TxContext): TimelockRegistry {
    TimelockRegistry {
        id: object::new(ctx),
        namespace_id: 0,
        policies: table::new(ctx),
        queued_actions: table::new(ctx),
    }
}

#[test_only]
public fun fast_forward(registry: &mut TimelockRegistry, action_id: vector<u8>, delta_seconds: u64) {
    if (table::contains(&registry.queued_actions, action_id)) {
        let action = table::borrow_mut(&mut registry.queued_actions, action_id);
        // executable_at'ı azalt (zamanı ileri al)
        if (action.executable_at >= delta_seconds) {
            action.executable_at = action.executable_at - delta_seconds;
        } else {
            action.executable_at = 0;
        };
    };
}

#[test_only]
public fun set_namespace_id_for_test(registry: &mut TimelockRegistry, namespace_id: u64) {
    registry.namespace_id = namespace_id;
}

}