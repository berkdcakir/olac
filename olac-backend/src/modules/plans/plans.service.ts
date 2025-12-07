import { PlanName, PlanInfo } from './plans.types';

const PLAN_INFO_MAP: Record<PlanName, PlanInfo> = {
  free: {
    name: 'free',
    level: 0,
    maxProjects: 5,
  },
  pro: {
    name: 'pro',
    level: 1,
    maxProjects: undefined,
  },
  enterprise: {
    name: 'enterprise',
    level: 2,
    maxProjects: undefined,
  },
};

export function getPlanInfo(plan: PlanName): PlanInfo {
  return PLAN_INFO_MAP[plan];
}

export function getMaxProjectsForPlan(plan: PlanName): number | undefined {
  return getPlanInfo(plan).maxProjects;
}

