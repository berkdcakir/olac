import Link from 'next/link';
import { PolicyPackSummary, PolicyPackDetail } from '@/lib/types';

interface PolicyPackCardProps {
  pack: PolicyPackSummary | PolicyPackDetail;
  useCaseCount?: number;
}

export default function PolicyPackCard({ pack, useCaseCount }: PolicyPackCardProps) {
  return (
    <Link href={`/policy-packs/${pack.id}`}>
      <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 shadow-sm transition-all hover:border-slate-700 hover:shadow-md">
        <h3 className="text-lg font-semibold text-white">{pack.name}</h3>
        <p className="mt-2 text-sm text-slate-400">{pack.description}</p>
        {useCaseCount !== undefined && (
          <div className="mt-4 text-xs text-slate-500">
            {useCaseCount} use case{useCaseCount !== 1 ? 's' : ''}
          </div>
        )}
        <div className="mt-4 text-sm text-blue-400 hover:text-blue-300">
          View details →
        </div>
      </div>
    </Link>
  );
}

