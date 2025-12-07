#[test_only]
module olac::olac_permissions_tests {
    use sui::test_scenario::{Self};
    use olac::olac_permissions::{Self, PermissionRegistry};
    use olac::olac_registry::{Self, ProjectRecord, AclRegistry};

    #[test]
    fun test_register_permission() {
        let owner = @0xA;
        let mut scenario = test_scenario::begin(owner);
        
        {
            let ctx = test_scenario::ctx(&mut scenario);
            olac::olac_registry::init_for_testing(ctx);
            olac::olac_permissions::init_for_testing(ctx);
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
            let mut perm_registry = test_scenario::take_shared<PermissionRegistry>(&scenario);
            let project = test_scenario::take_from_sender<ProjectRecord>(&scenario);
            let ctx = test_scenario::ctx(&mut scenario);
            
            let perm_id = 5001;
            olac_permissions::register_permission(
                &project,
                &mut perm_registry,
                perm_id,
                b"CAN_RECOVER",
                b"Can recover accounts",
                false,
                ctx
            );
            
            let exists = olac_permissions::permission_exists(
                &perm_registry,
                olac_registry::namespace_id(&project),
                perm_id
            );
            assert!(exists, 0);

            test_scenario::return_shared(perm_registry);
            test_scenario::return_to_sender(&scenario, project);
        };
        
        test_scenario::end(scenario);
    }

    #[test]
    fun test_permission_not_found() {
        let owner = @0xA;
        let mut scenario = test_scenario::begin(owner);
        
        {
            let ctx = test_scenario::ctx(&mut scenario);
            olac::olac_registry::init_for_testing(ctx);
            olac::olac_permissions::init_for_testing(ctx);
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
            let perm_registry = test_scenario::take_shared<PermissionRegistry>(&scenario);
            let project = test_scenario::take_from_sender<ProjectRecord>(&scenario);
            
            // Var olmayan permission
            let exists = olac_permissions::permission_exists(
                &perm_registry,
                olac_registry::namespace_id(&project),
                9999
            );
            assert!(!exists, 0);

            test_scenario::return_shared(perm_registry);
            test_scenario::return_to_sender(&scenario, project);
        };
        
        test_scenario::end(scenario);
    }
}
