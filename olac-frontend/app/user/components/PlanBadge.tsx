import React from "react";
import type { Plan } from "@/lib/types/plan";

interface Props {
  plan: Plan;
}

const PlanBadge: React.FC<Props> = ({ plan }) => {
  const isFree = plan === "FREE";
  const isPro = plan === "PRO";
  const isEnterprise = plan === "ENTERPRISE";

  let styles = "";
  let dotColor = "";
  let label = "";

  if (isFree) {
      styles = "border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300";
      dotColor = "bg-emerald-500";
      label = "Free Plan";
  } else if (isPro) {
      styles = "border-violet-500/40 bg-violet-500/10 text-violet-600 dark:text-violet-300";
      dotColor = "bg-violet-500";
      label = "Pro Plan";
  } else {
      styles = "border-indigo-500/40 bg-indigo-500/10 text-indigo-600 dark:text-indigo-300";
      dotColor = "bg-indigo-500";
      label = "Enterprise";
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-medium border ${styles}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${dotColor}`}
      />
      {label}
    </span>
  );
};

export default PlanBadge;
