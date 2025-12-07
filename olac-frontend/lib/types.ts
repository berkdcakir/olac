export type PlanName = 'free' | 'pro' | 'enterprise';

export interface Project {
  id: string;
  name: string;
  ownerAddress: string;
  plan: PlanName;
  planLevel: number;
  projectId: string;
  signatureFromOlac: string;
  createdAt: string;
  moveSnippet: string;
}

export interface CreateProjectInput {
  name: string;
  ownerAddress: string;
  plan: PlanName;
}

export interface PolicyPackSummary {
  id: string;
  name: string;
  description: string;
}

export interface PolicyUseCase {
  key: string;
  permissionKey: string;
  riskLevel: 'low' | 'medium' | 'high';
  summary: string;
}

export interface PolicyPackDetail extends PolicyPackSummary {
  useCases: PolicyUseCase[];
}

