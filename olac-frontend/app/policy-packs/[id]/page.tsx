import { fetchPolicyPack } from '@/lib/apiClient';
import { RiskBadge } from '@/components/Badge';
import { notFound } from 'next/navigation';
import { PolicyPackDetail } from '@/lib/types';

interface PolicyPackDetailPageProps {
  params: {
    id: string;
  };
}

export default async function PolicyPackDetailPage({ params }: PolicyPackDetailPageProps) {
  let pack: PolicyPackDetail | null = null;
  let error: string | null = null;

  try {
    pack = await fetchPolicyPack(params.id);
  } catch (err) {
    error = err instanceof Error ? err.message : 'Failed to fetch policy pack';
  }

  if (error || !pack) {
    notFound();
  }

  // TypeScript guard - pack is guaranteed to be non-null after notFound()
  const packData = pack as PolicyPackDetail;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-white">{packData.name}</h1>
        <p className="mt-2 text-slate-400">{packData.description}</p>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
        <h2 className="mb-4 text-lg font-semibold text-white">
          Use Cases ({packData.useCases.length})
        </h2>
        <div className="space-y-4">
          {packData.useCases.map((useCase) => (
            <div
              key={useCase.key}
              className="rounded-lg border border-slate-800 bg-slate-950 p-4"
            >
              <div className="mb-2 flex items-center justify-between">
                <h3 className="font-semibold text-white">{useCase.permissionKey}</h3>
                <RiskBadge riskLevel={useCase.riskLevel} />
              </div>
              <p className="text-sm text-slate-300">{useCase.summary}</p>
              <div className="mt-2 text-xs text-slate-500">Key: {useCase.key}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

