import { fetchPolicyPacks } from '@/lib/apiClient';
import PolicyPackCard from '@/components/PolicyPackCard';
import { PolicyPackDetail } from '@/lib/types';

export default async function PolicyPacksPage() {
  let policyPacks: PolicyPackDetail[] = [];
  let error: string | null = null;

  try {
    policyPacks = await fetchPolicyPacks();
  } catch (err) {
    error = err instanceof Error ? err.message : 'Failed to fetch policy packs';
  }

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold text-white">Policy Packs</h1>

      {error ? (
        <div className="rounded-xl border border-red-800 bg-red-900/20 p-4 text-red-400">
          Error: {error}
        </div>
      ) : policyPacks.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-8 text-center text-slate-400">
          No policy packs available.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {policyPacks.map((pack) => (
            <PolicyPackCard
              key={pack.id}
              pack={pack}
              useCaseCount={pack.useCases?.length}
            />
          ))}
        </div>
      )}
    </div>
  );
}

