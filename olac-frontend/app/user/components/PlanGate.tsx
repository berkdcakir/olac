import React, { ReactNode } from "react";
import type { Plan, PlanFeature } from "@/lib/types/plan";
import { hasFeature } from "@/lib/types/plan";
import { Lock } from "lucide-react";

interface PlanGateProps {
  plan: Plan;
  feature: PlanFeature;
  children: ReactNode;
  fallbackMessage?: string;
}

const PlanGate: React.FC<PlanGateProps> = ({ plan, feature, children, fallbackMessage }) => {
  const allowed = hasFeature(plan, feature);

  if (allowed) return <>{children}</>;

  // Kilitli görünüm
  return (
    <div className="relative group overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
      <div className="pointer-events-none opacity-40 blur-[2px] select-none p-4" aria-hidden="true">
        {children}
      </div>
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-50/60 dark:bg-slate-950/60 backdrop-blur-[1px] z-10 p-6 text-center">
        <div className="p-3 bg-indigo-100 dark:bg-indigo-900/30 rounded-full text-indigo-600 dark:text-indigo-400">
            <Lock size={20} />
        </div>
        <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-1">
                Bu özellik kilitli
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-[250px] mx-auto">
            {fallbackMessage || "Gelişmiş özelliklere erişmek için Enterprise planına geçiş yapın."}
            </p>
        </div>
      </div>
    </div>
  );
};

export default PlanGate;
