'use client';
import { useEffect, useState } from "react";
import { useRouter } from 'next/navigation';
import { loginUser, UserSession } from "@/lib/authUser";
import { fetchUserPortalOverview, OverviewResponse } from "@/lib/olacUserClient";
import { UserSidebar } from "./components/UserSidebar";
import { ProjectsSection } from "./components/ProjectsSection";
import { ApiKeysSection } from "./components/ApiKeysSection";
import PlanBadge from "./components/PlanBadge";
import UpgradeBanner from "./components/UpgradeBanner";
import PlanGate from "./components/PlanGate";
import PlanLimitsView from "./components/PlanLimitsView";
import { WalletGate } from "@/components/wallet/WalletGate";

type ActiveTab = "dashboard" | "projects" | "keys" | "plan" | "usage";

export default function UserPortal() {
  const router = useRouter();
  const [session, setSession] = useState<UserSession | null>(null);
  const [dashboardData, setDashboardData] = useState<OverviewResponse | null>(null);
  const [tab, setTab] = useState<ActiveTab>("dashboard");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Auto-login check from /login redirection
  useEffect(() => {
    const autoUser = localStorage.getItem('olac_auto_login');
    if (autoUser && !session) {
        handleLogin(autoUser);
        localStorage.removeItem('olac_auto_login');
    }
  }, []);

  useEffect(() => {
      if (session) {
          fetchUserPortalOverview(session.username).then(setDashboardData);
      }
  }, [session]);
  
  const handleLogin = async (username: string) => {
      setLoading(true);
      try {
        const s = await loginUser(username, "12345");
        setSession(s);
        localStorage.setItem('olac_current_user', username); // Pricing vb. için oturum bilgisi
        setError(null);
      } catch (e: any) {
        setError(e.message ?? "Giriş yapılamadı");
      } finally {
        setLoading(false);
      }
  };

  if (!session) {
      return (
          <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
              <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-xl max-w-md w-full border border-slate-100 dark:border-slate-800 text-center">
                  <h1 className="text-2xl font-bold mb-6 text-slate-900 dark:text-white">User Portal Giriş (MVP)</h1>
                  <div className="space-y-4">
                      <button 
                        onClick={() => handleLogin("user")}
                        disabled={loading}
                        className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors disabled:opacity-50"
                      >
                          {loading ? "Giriş Yapılıyor..." : "Standart Kullanıcı (Free)"}
                      </button>
                      <button 
                        onClick={() => handleLogin("superuser")}
                        disabled={loading}
                        className="w-full py-3 px-4 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-medium transition-colors disabled:opacity-50"
                      >
                          {loading ? "Giriş Yapılıyor..." : "Enterprise Kullanıcı"}
                      </button>
                  </div>
                  {error && <p className="mt-4 text-red-500 text-sm">{error}</p>}
                  <p className="mt-6 text-xs text-slate-400">Şifreler otomatik: 12345</p>
              </div>
          </div>
      );
  }

  const isEnterprise = session.plan === "ENTERPRISE";
  const isPro = session.plan === "PRO";
  const isFree = session.plan === "FREE";

  return (
    <WalletGate label={`${session.plan} dashboard'a erişmek için Sui cüzdanınızı bağlayın`}>
      <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
        <UserSidebar activeTab={tab} onChangeTab={setTab} isEnterprise={isEnterprise} />

        <main className="flex-1 p-8 space-y-8 overflow-y-auto h-screen">
        <header className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Merhaba, {session.stats.displayName}
            </h1>
            <div className="mt-2 flex items-center gap-2 text-sm">
                <span className="text-slate-500 dark:text-slate-400">Plan:</span>
                <PlanBadge plan={session.plan} />
            </div>
          </div>
          <div className="text-right">
             <button 
               onClick={() => {
                 setSession(null);
                 localStorage.removeItem('olac_current_user');
                 router.push('/');
               }}
               className="text-sm text-red-500 hover:text-red-600 font-medium"
             >
               Çıkış Yap
             </button>
             <div className="text-xs text-slate-400 mt-1">{dashboardData?.address || "..."}</div>
             <div className="text-xs text-slate-400">OLAC User Portal</div>
          </div>
        </header>

        {tab === "dashboard" && dashboardData ? (
          <div className="space-y-6">
            <UpgradeBanner plan={session.plan} username={session.username} />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Toplam Proje */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      Toplam Proje
                    </span>
                    <span className="text-xs text-slate-400">
                      {isEnterprise ? 'Limitsiz' : `${session.plan} limit: ${dashboardData.projects.limit}`}
                    </span>
                  </div>
                  <div className="text-3xl font-semibold text-slate-900 dark:text-white">
                    {dashboardData.projects.active}{" "}
                    <span className="text-base text-slate-400 font-normal">
                      / {dashboardData.projects.limit}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                    {isEnterprise ? "Enterprise planda proje sınırı yoktur." : `Bu planda en fazla ${dashboardData.projects.limit} proje oluşturabilirsiniz.`}
                  </p>
                  <button
                    className="mt-4 text-xs font-medium text-indigo-600 hover:underline disabled:opacity-40 dark:text-indigo-400"
                    disabled={dashboardData.projects.active >= dashboardData.projects.limit}
                    onClick={() => setTab("projects")}
                  >
                    Projelere git
                  </button>
                </div>

                {/* Akıllı Hesaplar & Guardian */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-5">
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Akıllı Hesaplar & Guardian
                  </span>
                  <div className="mt-3 space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-500 dark:text-slate-400">Toplam Akıllı Hesap</span>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {dashboardData.smartAccounts.count} / {dashboardData.smartAccounts.limit}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500 dark:text-slate-400">Kayıtlı Guardian</span>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {dashboardData.guardians.registered}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500 dark:text-slate-400">Bekleyen Kurtarma</span>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {dashboardData.guardians.pendingRecovery}
                      </span>
                    </div>
                  </div>
                  <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                    Guardian tabanlı kurtarma ve timelock ayarlarını proje detay sayfasından yönetebilirsiniz.
                  </p>
                </div>

                {/* Plan Özeti */}
                <div className={`rounded-2xl shadow-sm border p-5 ${
                    isPro 
                        ? "bg-violet-50 dark:bg-violet-900/10 border-violet-200 dark:border-violet-800" 
                        : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800"
                }`}>
                  <span className={`text-sm font-medium ${isPro ? "text-violet-700 dark:text-violet-300" : "text-slate-700 dark:text-slate-300"}`}>
                    Plan Özeti – {session.plan}
                  </span>
                  {isFree ? (
                    <ul className="mt-3 text-xs text-slate-600 dark:text-slate-400 space-y-1.5">
                      <li>• 1 OLAC projesi</li>
                      <li>• Temel akıllı hesap kurtarma</li>
                      <li>• Sınırlı log görüntüleme</li>
                      <li>• API anahtarları & webhook: kapalı</li>
                    </ul>
                  ) : isPro ? (
                    <ul className="mt-3 text-xs text-violet-600 dark:text-violet-300 space-y-1.5">
                      <li>• 5 Aktif Proje</li>
                      <li>• Gelişmiş Guardian Yönetimi</li>
                      <li>• 30 Günlük Log Saklama</li>
                      <li>• Yüksek Rate Limitler</li>
                    </ul>
                  ) : (
                    <ul className="mt-3 text-xs text-slate-600 dark:text-slate-400 space-y-1.5">
                      <li>• Sınırsıza yakın proje ve hesap</li>
                      <li>• Gelişmiş loglama & webhook</li>
                      <li>• Rol & izin yönetimi</li>
                      <li>• SLA ve kurumsal destek</li>
                    </ul>
                  )}
                  {isFree && (
                    <button
                      className="mt-4 inline-flex items-center text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                      onClick={() => setTab("plan")}
                    >
                      Plan yükseltme seçeneklerini gör
                    </button>
                  )}
                </div>
            </div>

            {/* Pro Plan’a özel bölüm */}
            {isPro && (
              <div className="rounded-2xl border border-violet-500/20 bg-violet-50 dark:bg-violet-900/10 p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-sm font-bold text-violet-900 dark:text-violet-100">
                      Pro Plan Özellikleri
                    </h2>
                    <p className="text-xs text-violet-700 dark:text-violet-300 mt-1 opacity-80">
                      Profesyonel geliştiriciler için tasarlanmış gelişmiş araç setiniz.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div className="rounded-xl bg-white dark:bg-slate-900 border border-violet-100 dark:border-violet-900/30 p-4 space-y-2 shadow-sm">
                    <p className="font-semibold text-slate-900 dark:text-white">
                      Çoklu Ortam Desteği
                    </p>
                    <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
                      Her proje için <strong>Dev / Staging / Prod</strong> ortamları.
                      Ortam bazlı API anahtarları ve ayrı log akışları.
                    </p>
                  </div>
                  <div className="rounded-xl bg-white dark:bg-slate-900 border border-violet-100 dark:border-violet-900/30 p-4 space-y-2 shadow-sm">
                    <p className="font-semibold text-slate-900 dark:text-white">
                      Gelişmiş Loglama
                    </p>
                    <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
                      30 günlük log saklama, hata oranı grafikleri, guardian
                      onay dağılımı ve Sui tx id’lerine kadar detaylı analiz.
                    </p>
                  </div>
                  <div className="rounded-xl bg-white dark:bg-slate-900 border border-violet-100 dark:border-violet-900/30 p-4 space-y-2 shadow-sm">
                    <p className="font-semibold text-slate-900 dark:text-white">
                      Esnek Rate Limit
                    </p>
                    <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
                      Günlük 100.000 istek limiti. API anahtarı ve proje bazlı
                      tüketim takibi.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Son Olaylar */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-5">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Son Zincir Üstü Olaylar
                  </span>
                  <span className="text-xs text-slate-400">
                    {isFree
                      ? "Free planda son 5 olayı görüntüleyebilirsiniz."
                      : "Tüm olay geçmişini görüntüleyebilirsiniz."}
                  </span>
                </div>

                {dashboardData.events.length === 0 ? (
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Henüz loglanmış bir olayınız bulunmuyor.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                        <tr className="text-xs text-slate-400 text-left border-b border-slate-100 dark:border-slate-800">
                            <th className="py-2 font-medium">Tür</th>
                            <th className="py-2 font-medium">Hesap</th>
                            <th className="py-2 font-medium">Tarih</th>
                        </tr>
                        </thead>
                        <tbody>
                        {dashboardData.events.map((e) => (
                            <tr key={e.id} className="border-b border-slate-50 dark:border-slate-800 last:border-0">
                            <td className="py-3 text-slate-700 dark:text-slate-300">{e.type}</td>
                            <td className="py-3 text-slate-500 dark:text-slate-400 font-mono text-xs">
                                {e.account}
                            </td>
                            <td className="py-3 text-slate-500 dark:text-slate-400 text-xs">
                                {new Date(e.timestamp).toLocaleString("tr-TR")}
                            </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                  </div>
                )}

                {isFree && (
                  <p className="mt-4 text-xs text-slate-400">
                    Detaylı loglama, filtreleme ve webhook bildirimleri Enterprise planında açılır.
                  </p>
                )}
            </div>
          </div>
        ) : (
            tab === "dashboard" && <div className="p-8 text-center text-slate-500">Yükleniyor...</div>
        )}

        {tab === "projects" && (
          <ProjectsSection session={session} />
        )}
        
        {tab === "keys" && <ApiKeysSection session={session} onChangeTab={setTab} />}
        
        {tab === "plan" && <PlanLimitsView />}

        {tab === "usage" && (
            <PlanGate 
                plan={session.plan} 
                feature="advancedLogs"
                fallbackMessage="Gelişmiş kullanım istatistikleri ve log analizleri sadece Enterprise planda mevcuttur."
            >
                <div className="p-8 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-center text-slate-500">
                    <h3 className="text-lg font-medium text-slate-900 dark:text-white mb-2">Enterprise Log Analizi</h3>
                    <p>Burada gelişmiş grafikler ve analizler yer alacak.</p>
                </div>
            </PlanGate>
        )}
      </main>
    </div>
    </WalletGate>
  );
}
