import { Project, CreateProjectInput, PolicyPackSummary, PolicyPackDetail } from './types';

const API_BASE_URL = process.env.NEXT_PUBLIC_OLAC_API_URL || 'http://localhost:4000';

async function fetchAPI<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(error.error || `HTTP error! status: ${response.status}`);
  }

  return response.json();
}

export async function fetchProjects(owner?: string): Promise<Project[]> {
  const endpoint = owner ? `/api/projects?owner=${owner}` : '/api/projects';
  return fetchAPI<Project[]>(endpoint);
}

export async function fetchProject(id: string): Promise<Project> {
  return fetchAPI<Project>(`/api/projects/${id}`);
}

export async function createProject(input: CreateProjectInput): Promise<Project> {
  return fetchAPI<Project>('/api/projects', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function fetchPolicyPacks(): Promise<PolicyPackDetail[]> {
  return fetchAPI<PolicyPackDetail[]>('/api/policy-packs');
}

export async function fetchPolicyPack(id: string): Promise<PolicyPackDetail> {
  return fetchAPI<PolicyPackDetail>(`/api/policy-packs/${id}`);
}

