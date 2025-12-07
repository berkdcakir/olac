'use client';
import { useEffect, useState } from 'react';
import { fetchDashboardStats, DashboardStats } from '@/lib/olacClient';

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const data = await fetchDashboardStats();
        setStats(data);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">
          Hoş geldin admin.
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Buradan registry kayıtlarını, roller ve guardian yapıları görebilir,
          yeni test senaryoları için zincir üstü çağrılar yapabilirsin.
        </p>
      </div>

      {/* Kartlar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard
          title="Toplam Kayıtlı Hesap"
          value={loading ? "…" : stats?.totalAccounts ?? "-"}
        />
        <StatCard
          title="Aktif Roller"
          value={loading ? "…" : stats?.activeRoles ?? "-"}
        />
        <StatCard
          title="Bekleyen Kurtarma Talebi"
          value={loading ? "…" : stats?.pendingRecoveries ?? "-"}
        />
      </div>

      {/* Dashboard widget alanı */}
      <div className="mt-6 border border-dashed border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 h-64 flex items-center justify-center text-slate-400 text-sm">
        Dashboard Widget Alanı (Modüller buraya eklenecek)
      </div>
    </div>
  );
}

function StatCard({ title, value }: { title: string; value: string | number }) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 px-5 py-4 flex flex-col gap-1 shadow-sm">
      <div className="text-xs uppercase tracking-wide text-slate-500">
        {title}
      </div>
      <div className="text-3xl font-semibold text-slate-900 dark:text-white">{value}</div>
    </div>
  );
}

