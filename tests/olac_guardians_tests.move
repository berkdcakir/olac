#[test_only]
module olac::olac_guardians_tests {
    use sui::test_scenario::{Self};
    use olac::olac_guardians::{Self, GuardianRegistry};
    use olac::olac_registry::{Self, ProjectRecord, AclRegistry};

    #[test]
    fun test_register_guardians_and_threshold() {
        let owner = @0xA;
        let user = @0xB;
        let mut scenario = test_scenario::begin(owner);
        
        {
            let ctx = test_scenario::ctx(&mut scenario);
            olac::olac_registry::init_for_testing(ctx);
            olac::olac_guardians::init_for_testing(ctx);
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
            let mut g_registry = test_scenario::take_shared<GuardianRegistry>(&scenario);
            let project = test_scenario::take_from_sender<ProjectRecord>(&scenario);
            let ctx = test_scenario::ctx(&mut scenario);

            // Namespace ID'yi set et
            olac_guardians::set_namespace_id_for_test(&mut g_registry, olac_registry::namespace_id(&project));

            let g1 = @0x11;
            let g2 = @0x12;
            let g3 = @0x13;
            let guardians = vector[g1, g2, g3];

            olac_guardians::init_guardians(
                &project,
                &mut g_registry,
                user,
                guardians,
                2,
                ctx
            );

            assert!(olac_guardians::has_guardian_set(&g_registry, user), 0);

            test_scenario::return_shared(g_registry);
            test_scenario::return_to_sender(&scenario, project);
        };

        test_scenario::end(scenario);
    }

    #[test]
    #[expected_failure(abort_code = olac::olac_guardians::E_INVALID_THRESHOLD)]
    fun test_invalid_threshold() {
        let owner = @0xA;
        let user = @0xB;
        let mut scenario = test_scenario::begin(owner);
        
        {
            let ctx = test_scenario::ctx(&mut scenario);
            olac::olac_registry::init_for_testing(ctx);
            olac::olac_guardians::init_for_testing(ctx);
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
            let mut g_registry = test_scenario::take_shared<GuardianRegistry>(&scenario);
            let project = test_scenario::take_from_sender<ProjectRecord>(&scenario);
            let ctx = test_scenario::ctx(&mut scenario);

            // Namespace ID'yi set et
            olac_guardians::set_namespace_id_for_test(&mut g_registry, olac_registry::namespace_id(&project));

            // Threshold (3) > Guardian Sayısı (2) - hata bekleniyor
            olac_guardians::init_guardians(
                &project,
                &mut g_registry,
                user,
                vector[@0x1, @0x2], 
                3, 
                ctx
            );
            
            test_scenario::return_shared(g_registry);
            test_scenario::return_to_sender(&scenario, project);
        };
        
        test_scenario::end(scenario);
    }
}
