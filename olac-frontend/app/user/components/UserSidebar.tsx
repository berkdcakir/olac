import { LayoutDashboard, Box, Key, CreditCard, Activity } from 'lucide-react';

type ActiveTab = "dashboard" | "projects" | "keys" | "plan" | "usage";

type Props = {
  activeTab: ActiveTab;
  onChangeTab: (t: ActiveTab) => void;
  isEnterprise: boolean;
};

export function UserSidebar({ activeTab, onChangeTab, isEnterprise }: Props) {
  const itemClass = (tab: ActiveTab) =>
    `px-4 py-3 rounded-xl text-sm cursor-pointer flex items-center gap-3 transition-colors ${
      activeTab === tab
        ? "bg-indigo-600 text-white shadow-md"
        : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
    }`;

  return (
    <aside className="w-64 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col gap-2 h-screen sticky top-0 overflow-y-auto">
      <div className="mb-6 px-4 font-bold text-xl text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
         OLAC Portal
      </div>

      <div className={itemClass("dashboard")} onClick={() => onChangeTab("dashboard")}>
        <LayoutDashboard size={18} />
        Genel Bakış
      </div>
      <div className={itemClass("projects")} onClick={() => onChangeTab("projects")}>
        <Box size={18} />
        Projelerim
      </div>
      <div className={itemClass("keys")} onClick={() => onChangeTab("keys")}>
        <Key size={18} />
        API Anahtarları
      </div>
      <div className={itemClass("plan")} onClick={() => onChangeTab("plan")}>
        <CreditCard size={18} />
        Plan & Limitler
      </div>

      {isEnterprise && (
        <div className={itemClass("usage")} onClick={() => onChangeTab("usage")}>
          <Activity size={18} />
          Kullanım & Loglar
        </div>
      )}
    </aside>
  );
}

