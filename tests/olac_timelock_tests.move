#[test_only]
module olac::olac_timelock_tests {
    use sui::test_scenario::{Self};
    use sui::clock::{Self, Clock};
    use olac::olac_timelock::{Self, TimelockRegistry};
    use olac::olac_registry::{Self, ProjectRecord, AclRegistry};

    #[test]
    fun test_queue_and_execute_after_delay() {
        let owner = @0xA;
        let mut scenario = test_scenario::begin(owner);
        
        {
            let ctx = test_scenario::ctx(&mut scenario);
            olac::olac_registry::init_for_testing(ctx);
            olac::olac_timelock::init_for_testing(ctx);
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
            // Clock'u oluştur ve paylaş
            let ctx = test_scenario::ctx(&mut scenario);
            let clock = clock::create_for_testing(ctx);
            clock::share_for_testing(clock);
        };

        test_scenario::next_tx(&mut scenario, owner);
        
        {
            let mut timelock = test_scenario::take_shared<TimelockRegistry>(&scenario);
            let project = test_scenario::take_from_sender<ProjectRecord>(&scenario);
            let clock = test_scenario::take_shared<Clock>(&scenario);
            let ctx = test_scenario::ctx(&mut scenario);
            
            // Namespace ID'yi set et
            olac_timelock::set_namespace_id_for_test(&mut timelock, olac_registry::namespace_id(&project));
            
            let perm_id = 5001;
            let delay = 100;
            
            // Policy oluştur
            olac_timelock::set_timelock_policy(&project, &mut timelock, perm_id, delay, ctx);
            
            // Action queue et
            let action_id = b"action1";
            olac_timelock::queue_action(
                &project,
                &mut timelock,
                action_id,
                perm_id,
                b"data",
                &clock,
                ctx
            );
            
            // Fast forward
            olac_timelock::fast_forward(&mut timelock, action_id, delay + 1);
            
            let ready = olac_timelock::is_action_ready(&timelock, action_id, &clock);
            assert!(ready, 0);
            
            // Execute
            olac_timelock::execute_action(&mut timelock, action_id, &clock, ctx);
            
            // Policy hala var mı kontrol et
            let has_policy = olac_timelock::has_timelock_policy(&timelock, perm_id);
            assert!(has_policy, 1);

            test_scenario::return_shared(timelock);
            test_scenario::return_shared(clock);
            test_scenario::return_to_sender(&scenario, project);
        };
        
        test_scenario::end(scenario);
    }

    #[test]
    fun test_cannot_execute_before_delay() {
        let owner = @0xA;
        let mut scenario = test_scenario::begin(owner);
        
        {
            let ctx = test_scenario::ctx(&mut scenario);
            olac::olac_registry::init_for_testing(ctx);
            olac::olac_timelock::init_for_testing(ctx);
            let clock = clock::create_for_testing(ctx);
            clock::share_for_testing(clock);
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
            // Clock'u oluştur ve paylaş
            let ctx = test_scenario::ctx(&mut scenario);
            let clock = clock::create_for_testing(ctx);
            clock::share_for_testing(clock);
        };

        test_scenario::next_tx(&mut scenario, owner);
        
        {
            let mut timelock = test_scenario::take_shared<TimelockRegistry>(&scenario);
            let project = test_scenario::take_from_sender<ProjectRecord>(&scenario);
            let clock = test_scenario::take_shared<Clock>(&scenario);
            let ctx = test_scenario::ctx(&mut scenario);
            
            // Namespace ID'yi set et
            olac_timelock::set_namespace_id_for_test(&mut timelock, olac_registry::namespace_id(&project));
            
            let perm_id = 5002;
            let delay = 100;
            
            olac_timelock::set_timelock_policy(&project, &mut timelock, perm_id, delay, ctx);
            
            let action_id = b"action2";
            olac_timelock::queue_action(
                &project,
                &mut timelock,
                action_id,
                perm_id,
                b"data",
                &clock,
                ctx
            );
            
            // Süre dolmadan
            olac_timelock::fast_forward(&mut timelock, action_id, delay - 10);
            
            let ready = olac_timelock::is_action_ready(&timelock, action_id, &clock);
            assert!(!ready, 0);

            test_scenario::return_shared(timelock);
            test_scenario::return_shared(clock);
            test_scenario::return_to_sender(&scenario, project);
        };
        
        test_scenario::end(scenario);
    }
}
