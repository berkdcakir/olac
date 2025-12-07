import { PlanName } from '../plans/plans.types';

export interface CreateProjectInput {
  name: string;
  ownerAddress: string;
  plan: PlanName;
}

export interface Project {
  id: string; // uuid
  name: string;
  ownerAddress: string;
  plan: PlanName;
  planLevel: number; // 0, 1, 2
  projectId: string; // zincire gidecek ID (string)
  signatureFromOlac: string;
  createdAt: string; // ISO timestamp
}

export interface ProjectResponse extends Project {
  moveSnippet: string;
}

