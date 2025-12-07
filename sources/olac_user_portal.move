module olac::olac_user_portal {
    use sui::object::{Self, UID};
    use std::string::{Self as StringModule, String};
    use std::option;
    use std::vector;
    use sui::tx_context::TxContext;
    use sui::transfer;

    /// Plan tipleri (0 = FREE, 1 = ENTERPRISE)
    public struct UserPlan has copy, drop, store {
        code: u8,
    }

    const PLAN_FREE: u8 = 0;
    const PLAN_ENTERPRISE: u8 = 1;

    /// Kullanıcının özet profili
    public struct UserProfile has copy, drop, store {
        username: String,
        display_name: String,
        plan: UserPlan,
        max_projects: u64,
        used_projects: u64,
    }

    /// Tek bir global registry objesi
    public struct UserRegistry has key {
        id: UID,
        users: vector<UserProfile>, // MVP için basit tutuyoruz
    }

    /// Init – admin panelden deploy sırasında bir kere çağrılır
    /// Not: Gerçek hayatta init fonksiyonu modül yayınlanırken otomatik çalışır, 
    /// ancak test/dev için manuel çağrılabilir veya init içinde yapılabilir.
    /// Burada entry function olarak bıraktım, deploy sonrası manuel çağrılabilir.
    /// Eğer otomatik çalışsın istenirse `fun init(ctx: &mut TxContext)` olmalı.
    /// Kullanıcının isteği `init_user_registry` adında entry fun.
    public entry fun init_user_registry(ctx: &mut TxContext) {
        let uid = object::new(ctx);
        let mut users = vector::empty<UserProfile>();

        // user -> FREE
        let user_name = StringModule::utf8(b"user");
        let user_display = StringModule::utf8(b"Standart Kullanıcı");
        let user_profile = UserProfile {
            username: user_name,
            display_name: user_display,
            plan: UserPlan { code: PLAN_FREE },
            max_projects: 5,
            used_projects: 0,
        };
        vector::push_back(&mut users, user_profile);

        // superuser -> ENTERPRISE
        let su_name = StringModule::utf8(b"superuser");
        let su_display = StringModule::utf8(b"Enterprise Kullanıcı");
        let su_profile = UserProfile {
            username: su_name,
            display_name: su_display,
            plan: UserPlan { code: PLAN_ENTERPRISE },
            max_projects: 9999, // Enterprise “sınırsız” gibi
            used_projects: 0,
        };
        vector::push_back(&mut users, su_profile);

        let registry = UserRegistry { id: uid, users };
        transfer::share_object(registry);
    }

    /// Sadece okuma – username’e göre profil döner
    public fun view_user_profile(
        registry: &UserRegistry,
        username: String
    ): option::Option<UserProfile> {
        let len = vector::length(&registry.users);
        let mut i = 0;
        while (i < len) {
            let p = vector::borrow(&registry.users, i);
            if (StringModule::as_bytes(&p.username) == StringModule::as_bytes(&username)) {
                return option::some(*p)
            };
            i = i + 1;
        };
        option::none<UserProfile>()
    }

    /// Plan bilgisi + limitleri tek struct ile dönmek için küçük bir view
    public struct UserPortalStats has copy, drop, store {
        profile: UserProfile,
        can_create_project: bool,
    }

    public fun view_portal_stats(
        registry: &UserRegistry,
        username_bytes: vector<u8>
    ): option::Option<UserPortalStats> {
        let username = StringModule::utf8(username_bytes);
        let mut opt = view_user_profile(registry, username);
        if (option::is_none(&opt)) {
            return option::none<UserPortalStats>()
        };
        let profile = option::extract(&mut opt); // extract mut alır
        let can_create = profile.used_projects < profile.max_projects;
        
        // profile move edildiği için tekrar oluşturmamız veya copy almamız gerek
        // UserProfile copy ability'ye sahip, direkt kullanabiliriz ama extract option'ı tüketir.
        // option::extract consumption is tricky. Let's use borrow/deref pattern if possible or recreate.
        // Actually `UserProfile` has `copy`. `option::extract` returns T.
        
        let stats = UserPortalStats { profile, can_create_project: can_create };
        option::some<UserPortalStats>(stats)
    }
}

