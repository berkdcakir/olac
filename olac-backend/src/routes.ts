import { Router } from 'express';
import projectsRouter from './modules/projects/projects.controller';
import policyPacksRouter from './modules/policy-packs/policyPacks.controller';

const router = Router();

// Mount routers
router.use('/projects', projectsRouter);
router.use('/policy-packs', policyPacksRouter);

export default router;

