#[test_only]
module olac::olac_bindings_tests {
    use sui::test_scenario::{Self};
    use olac::olac_bindings::{Self, PrincipalBinding};
    use olac::olac_roles::{Self, RoleStorage};
    use olac::olac_registry::{Self, ProjectRecord, AclRegistry};

    #[test]
    fun test_assign_and_revoke_role() {
        let owner = @0xA;
        let principal = @0xB;
        let mut scenario = test_scenario::begin(owner);
        
        {
            let ctx = test_scenario::ctx(&mut scenario);
            olac::olac_registry::init_for_testing(ctx);
            olac::olac_roles::init_for_testing(ctx);
            olac::olac_bindings::init_for_testing(ctx);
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
            olac_roles::create_role(&project, &mut storage, role_id, b"USER", b"User role", ctx);
            test_scenario::return_shared(storage);
            test_scenario::return_to_sender(&scenario, project);
        };

        test_scenario::next_tx(&mut scenario, owner);
        
        {
            let mut binding = test_scenario::take_shared<PrincipalBinding>(&scenario);
            let project = test_scenario::take_from_sender<ProjectRecord>(&scenario);
            let ctx = test_scenario::ctx(&mut scenario);
            
            // Namespace ID'yi set et
            olac_bindings::set_namespace_id_for_test(&mut binding, olac_registry::namespace_id(&project));
            
            let role_id = 1001;
            
            // Role ata
            olac_bindings::assign_role(&project, &mut binding, principal, role_id, ctx);
            
            let has_role = olac_bindings::has_role(&binding, principal, role_id);
            assert!(has_role, 0);
            
            // Role iptal et
            olac_bindings::revoke_role(&project, &mut binding, principal, role_id, ctx);
            
            let still_has = olac_bindings::has_role(&binding, principal, role_id);
            assert!(!still_has, 1);

            test_scenario::return_shared(binding);
            test_scenario::return_to_sender(&scenario, project);
        };
        
        test_scenario::end(scenario);
    }

    #[test]
    fun test_binding_consistency() {
        let owner = @0xA;
        let principal = @0xC;
        let mut scenario = test_scenario::begin(owner);
        
        {
            let ctx = test_scenario::ctx(&mut scenario);
            olac::olac_registry::init_for_testing(ctx);
            olac::olac_roles::init_for_testing(ctx);
            olac::olac_bindings::init_for_testing(ctx);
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
            
            let role_id1 = 1001;
            let role_id2 = 1002;
            olac_roles::create_role(&project, &mut storage, role_id1, b"ROLE1", b"Role 1", ctx);
            olac_roles::create_role(&project, &mut storage, role_id2, b"ROLE2", b"Role 2", ctx);
            test_scenario::return_shared(storage);
            test_scenario::return_to_sender(&scenario, project);
        };

        test_scenario::next_tx(&mut scenario, owner);
        
        {
            let mut binding = test_scenario::take_shared<PrincipalBinding>(&scenario);
            let project = test_scenario::take_from_sender<ProjectRecord>(&scenario);
            let ctx = test_scenario::ctx(&mut scenario);
            
            // Namespace ID'yi set et
            olac_bindings::set_namespace_id_for_test(&mut binding, olac_registry::namespace_id(&project));
            
            olac_bindings::assign_role(&project, &mut binding, principal, 1001, ctx);
            olac_bindings::assign_role(&project, &mut binding, principal, 1002, ctx);
            
            let roles = olac_bindings::roles_list(&binding, principal);
            let len = vector::length(roles);
            assert!(len == 2, 0);

            test_scenario::return_shared(binding);
            test_scenario::return_to_sender(&scenario, project);
        };
        
        test_scenario::end(scenario);
    }
}
