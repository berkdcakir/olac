export type PlanName = 'free' | 'pro' | 'enterprise';

export interface PlanInfo {
  name: PlanName;
  level: number; // 0 free, 1 pro, 2 enterprise
  maxProjects?: number; // free için 5, diğerleri undefined
}

