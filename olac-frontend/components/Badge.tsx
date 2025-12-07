import { PlanName } from '@/lib/types';

interface BadgeProps {
  plan: PlanName;
  children?: React.ReactNode;
}

export default function Badge({ plan, children }: BadgeProps) {
  const planLabels: Record<PlanName, string> = {
    free: 'Free',
    pro: 'Pro',
    enterprise: 'Enterprise',
  };

  const planColors: Record<PlanName, string> = {
    free: 'bg-slate-600 text-slate-100',
    pro: 'bg-blue-600 text-blue-100',
    enterprise: 'bg-purple-600 text-purple-100',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${planColors[plan]}`}
    >
      {children || planLabels[plan]}
    </span>
  );
}

interface RiskBadgeProps {
  riskLevel: 'low' | 'medium' | 'high';
}

export function RiskBadge({ riskLevel }: RiskBadgeProps) {
  const riskColors = {
    low: 'bg-green-600 text-green-100',
    medium: 'bg-yellow-600 text-yellow-100',
    high: 'bg-red-600 text-red-100',
  };

  const riskLabels = {
    low: 'Low',
    medium: 'Medium',
    high: 'High',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${riskColors[riskLevel]}`}
    >
      {riskLabels[riskLevel]}
    </span>
  );
}

