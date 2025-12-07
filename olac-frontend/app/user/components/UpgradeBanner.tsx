import React, { useState } from "react";
import type { Plan } from "@/lib/types/plan";
import UpgradeRequestModal from "./UpgradeRequestModal";
import { Sparkles } from "lucide-react";

interface Props {
  plan: Plan;
  username: string;
}

const UpgradeBanner: React.FC<Props> = ({ plan, username }) => {
  const [open, setOpen] = useState(false);

  if (plan !== "FREE") return null; // sadece free görsün

  return (
    <>
      <div className="rounded-2xl border border-indigo-200 dark:border-indigo-900 bg-gradient-to-r from-indigo-50 via-white to-white dark:from-indigo-900/20 dark:via-slate-900 dark:to-slate-900 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-start gap-3">
            <div className="p-2 bg-indigo-100 dark:bg-indigo-900/50 rounded-lg text-indigo-600 dark:text-indigo-400 mt-1 sm:mt-0">
                <Sparkles size={18} />
            </div>
            <div className="space-y-1">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Projeniz büyüyor mu? Limitlere takılmayın.
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-lg">
                    Enterprise plan ile daha yüksek rate limitler, uzun süreli log saklama ve ekip bazlı yönetim özelliklerine erişebilirsiniz.
                </p>
            </div>
        </div>
        <button
          onClick={() => setOpen(true)}
          className="whitespace-nowrap text-xs font-medium rounded-xl px-4 py-2.5 bg-indigo-600 text-white hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-500/20"
        >
          Enterprise’a Geçiş Talebi
        </button>
      </div>

      <UpgradeRequestModal 
        open={open} 
        onClose={() => setOpen(false)} 
        username={username}
      />
    </>
  );
};

export default UpgradeBanner;
