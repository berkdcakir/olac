export type Plan = "FREE" | "ENTERPRISE" | "PRO";

export interface MeResponse {
  username: string;
  plan: Plan;
}

export type PlanFeature =
  | "advancedLogs"
  | "extendedRetention"
  | "highRateLimit"
  | "unlimitedProjects"
  | "teamManagement";

export const PLAN_FEATURES: Record<Plan, PlanFeature[]> = {
  FREE: [],
  PRO: ["highRateLimit"],
  ENTERPRISE: [
    "advancedLogs",
    "extendedRetention",
    "highRateLimit",
    "unlimitedProjects",
    "teamManagement",
  ],
};

export const hasFeature = (plan: Plan, feature: PlanFeature) =>
  PLAN_FEATURES[plan]?.includes(feature) ?? false;
