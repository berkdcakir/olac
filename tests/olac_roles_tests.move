#[test_only]
module olac::olac_roles_tests {
    use sui::test_scenario::{Self};
    use olac::olac_roles::{Self, RoleStorage};
    use olac::olac_registry::{Self, ProjectRecord, AclRegistry};

    #[test]
    fun test_create_role_and_assign() {
        let owner = @0xA;
        let mut scenario = test_scenario::begin(owner);
        
        // Init
        {
            let ctx = test_scenario::ctx(&mut scenario);
            olac::olac_registry::init_for_testing(ctx);
            olac::olac_roles::init_for_testing(ctx);
        };

        test_scenario::next_tx(&mut scenario, owner);
        
        // Proje kaydı
        {
            let mut registry = test_scenario::take_shared<AclRegistry>(&scenario);
            let ctx = test_scenario::ctx(&mut scenario);
            olac_registry::register_project(
                &mut registry,
                owner,
                b"test-project",
                1,
                vector::empty(),
                ctx
            );
            test_scenario::return_shared(registry);
        };

        test_scenario::next_tx(&mut scenario, owner);
        
        // Rol oluştur
        {
            let mut storage = test_scenario::take_shared<RoleStorage>(&scenario);
            let project = test_scenario::take_from_sender<ProjectRecord>(&scenario);
            let ctx = test_scenario::ctx(&mut scenario);
            
            let admin_role_id = 1001;
            olac_roles::create_role(
                &project,
                &mut storage,
                admin_role_id,
                b"ADMIN",
                b"Admin role",
                ctx
            );
            
            // Rol var mı kontrol et
            let exists = olac_roles::role_exists(
                &storage,
                olac_registry::namespace_id(&project),
                admin_role_id
            );
            assert!(exists, 0);

            test_scenario::return_shared(storage);
            test_scenario::return_to_sender(&scenario, project);
        };
        
        test_scenario::end(scenario);
    }

    #[test]
    fun test_add_permission_to_role() {
        let owner = @0xA;
        let mut scenario = test_scenario::begin(owner);
        
        {
            let ctx = test_scenario::ctx(&mut scenario);
            olac::olac_registry::init_for_testing(ctx);
            olac::olac_roles::init_for_testing(ctx);
        };

        test_scenario::next_tx(&mut scenario, owner);
        
        {
            let mut registry = test_scenario::take_shared<AclRegistry>(&scenario);
            let ctx = test_scenario::ctx(&mut scenario);
            olac_registry::register_project(&mut registry, owner, b"proj", 0, vector::empty(), ctx);
            test_scenario::return_shared(registry);
        };

        test_scenario::next_tx(&mut scenario, owner);
        
        {
            let mut storage = test_scenario::take_shared<RoleStorage>(&scenario);
            let project = test_scenario::take_from_sender<ProjectRecord>(&scenario);
            let ctx = test_scenario::ctx(&mut scenario);
            
            let role_id = 1001;
            olac_roles::create_role(&project, &mut storage, role_id, b"EDITOR", b"Editor", ctx);
            test_scenario::return_shared(storage);
            test_scenario::return_to_sender(&scenario, project);
        };

        test_scenario::next_tx(&mut scenario, owner);
        
        {
            let mut storage = test_scenario::take_shared<RoleStorage>(&scenario);
            let project = test_scenario::take_from_sender<ProjectRecord>(&scenario);
            let mut role = test_scenario::take_from_sender<olac_roles::RoleObject>(&scenario);
            let ctx = test_scenario::ctx(&mut scenario);
            
            // Permission ekle
            let perm_id = 5001;
            olac_roles::add_permission_to_role(&project, &mut storage, &mut role, perm_id, ctx);
            
            let has_perm = olac_roles::has_permission(&role, perm_id);
            assert!(has_perm, 0);

            test_scenario::return_shared(storage);
            test_scenario::return_to_sender(&scenario, project);
            test_scenario::return_to_sender(&scenario, role);
        };
        
        test_scenario::end(scenario);
    }
}
