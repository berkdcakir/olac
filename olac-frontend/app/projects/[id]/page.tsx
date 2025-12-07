import { fetchProject, fetchPolicyPacks } from '@/lib/apiClient';
import MoveSnippetBox from '@/components/MoveSnippetBox';
import Badge from '@/components/Badge';
import PolicyPackCard from '@/components/PolicyPackCard';
import { notFound } from 'next/navigation';
import { Project, PolicyPackDetail } from '@/lib/types';

interface ProjectDetailPageProps {
  params: {
    id: string;
  };
}

export default async function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  let project: Project | null = null;
  let policyPacks: PolicyPackDetail[] = [];
  let error: string | null = null;

  try {
    project = await fetchProject(params.id);
  } catch (err) {
    error = err instanceof Error ? err.message : 'Failed to fetch project';
  }

  if (error || !project) {
    notFound();
  }

  try {
    policyPacks = await fetchPolicyPacks();
  } catch (err) {
    // Policy packs optional, don't fail if they can't be loaded
  }

  const shortAddress = `${project.ownerAddress.slice(0, 6)}...${project.ownerAddress.slice(-4)}`;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-white">{project.name}</h1>
        <div className="mt-2 flex items-center space-x-4">
          <Badge plan={project.plan} />
          <span className="text-sm text-slate-400">Level: {project.planLevel}</span>
        </div>
      </div>

      <div className="mb-6 grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="mb-4 text-lg font-semibold text-white">Project Details</h2>
          <dl className="space-y-3">
            <div>
              <dt className="text-sm text-slate-400">Owner Address</dt>
              <dd className="mt-1 font-mono text-sm text-white">{shortAddress}</dd>
            </div>
            <div>
              <dt className="text-sm text-slate-400">Project ID</dt>
              <dd className="mt-1 font-mono text-xs text-slate-300">{project.projectId}</dd>
            </div>
            <div>
              <dt className="text-sm text-slate-400">Created At</dt>
              <dd className="mt-1 text-sm text-white">
                {new Date(project.createdAt).toLocaleString()}
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="mb-4 text-lg font-semibold text-white">Signature</h2>
          <div className="rounded-lg bg-slate-950 p-3">
            <code className="break-all font-mono text-xs text-slate-300">
              {project.signatureFromOlac}
            </code>
          </div>
        </div>
      </div>

      <div className="mb-6">
        <MoveSnippetBox snippet={project.moveSnippet} />
      </div>

      {policyPacks.length > 0 && (
        <div>
          <h2 className="mb-4 text-xl font-semibold text-white">Recommended Policy Packs</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {policyPacks.slice(0, 6).map((pack) => (
              <PolicyPackCard
                key={pack.id}
                pack={pack}
                useCaseCount={pack.useCases?.length}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

