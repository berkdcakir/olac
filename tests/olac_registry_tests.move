#[test_only]
module olac::olac_registry_tests {
    use sui::test_scenario::{Self};
    use olac::olac_registry::{Self, AclRegistry};

    #[test]
    fun test_register_project() {
        let owner = @0xA;
        let mut scenario = test_scenario::begin(owner);
        
        {
            let ctx = test_scenario::ctx(&mut scenario);
            olac::olac_registry::init_for_testing(ctx);
        };

        test_scenario::next_tx(&mut scenario, owner);
        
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
            
            let is_registered = olac_registry::is_project_registered(&registry, b"test-project");
            assert!(is_registered, 0);
            
            let namespace_id = olac_registry::get_namespace_id(&registry, b"test-project");
            assert!(namespace_id == 1, 1);

            test_scenario::return_shared(registry);
        };
        
        test_scenario::end(scenario);
    }

    #[test]
    fun test_project_namespace_isolation() {
        let owner1 = @0xA;
        let owner2 = @0xB;
        let mut scenario = test_scenario::begin(owner1);
        
        {
            let ctx = test_scenario::ctx(&mut scenario);
            olac::olac_registry::init_for_testing(ctx);
        };

        test_scenario::next_tx(&mut scenario, owner1);
        
        {
            let mut registry = test_scenario::take_shared<AclRegistry>(&scenario);
            let ctx = test_scenario::ctx(&mut scenario);
            
            olac_registry::register_project(&mut registry, owner1, b"proj1", 0, vector::empty(), ctx);
            test_scenario::return_shared(registry);
        };

        test_scenario::next_tx(&mut scenario, owner2);
        
        {
            let mut registry = test_scenario::take_shared<AclRegistry>(&scenario);
            let ctx = test_scenario::ctx(&mut scenario);
            
            olac_registry::register_project(&mut registry, owner2, b"proj2", 0, vector::empty(), ctx);
            
            let ns1 = olac_registry::get_namespace_id(&registry, b"proj1");
            let ns2 = olac_registry::get_namespace_id(&registry, b"proj2");
            
            // Farklı namespace'ler olmalı
            assert!(ns1 != ns2, 0);

            test_scenario::return_shared(registry);
        };
        
        test_scenario::end(scenario);
    }
}
