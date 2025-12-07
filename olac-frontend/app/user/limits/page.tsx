'use client';

import React, { useEffect, useState } from "react";
import { Plan } from "@/lib/types/plan";
import PlanBadge from "../components/PlanBadge";
import UpgradeRequestModal from "../components/UpgradeRequestModal";
import { ArrowLeft, BarChart3, Database, Key, Shield, Activity } from "lucide-react";
import Link from "next/link";

// Backend URL
const API_BASE_URL = "http://localhost:4000";

interface UsageSummary {
  projectsUsed: number;
  maxProjects: number;
  apiKeysUsed: number;
  maxApiKeys: number;
  dailyRequestsUsed: number;
  dailyRequestsLimit: number;
  logRetentionDays: number;
}

export default function PlanLimitsPage() {
  const [plan, setPlan] = useState<Plan>("FREE");
  const [usage, setUsage] = useState<UsageSummary | null>(null);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [username, setUsername] = useState<string | null>(null);

  useEffect(() => {
    const user = localStorage.getItem('olac_current_user');
    if (!user) return;
    setUsername(user);

    // Kullanıcı planı
    (async () => {
      try {
        const meRes = await fetch(`${API_BASE_URL}/api/users/${user}/plan`);
        if (meRes.ok) {
            const me = await meRes.json();
            setPlan(me.plan as Plan);
        }
      } catch (e) {
          console.error(e);
      }
    })();

    // Kullanım ve limitler
    (async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/users/${user}/usage`);
        if (res.ok) {
            const data = await res.json();
            setUsage(data as UsageSummary);
        }
      } catch (e) {
          console.error(e);
      }
    })();
  }, []);

  const isFree = plan === "FREE";

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white font-sans p-6 md:p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Üst başlık */}
        <header className="flex items-center justify-between pb-6 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-4">
            <Link href="/user" className="p-2 -ml-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors">
                <ArrowLeft size={20} />
            </Link>
            <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                Plan ve Limitler
                </h1>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Kaynak kullanımınızı ve plan detaylarınızı buradan takip edebilirsiniz.
                </p>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className="text-xs text-slate-500 dark:text-slate-400">Mevcut Plan</span>
            <PlanBadge plan={plan} />
          </div>
        </header>

        {/* Plan özeti ve kullanım kartları */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Kart 1: Plan durumu */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm flex flex-col h-full">
            <div className="flex items-center gap-2 mb-4">
                <Shield className="text-indigo-600 dark:text-indigo-400" size={20} />
                <h3 className="font-semibold text-slate-900 dark:text-white">Plan Durumu</h3>
            </div>
            
            <div className="flex-1">
                <p className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
                {isFree ? "Free Plan" : "Enterprise"}
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                {isFree 
                    ? "Free plan; kişisel kullanım, test ve PoC senaryoları için tasarlanmıştır. Yüksek hacimli, üretim ortamı ve ekip kullanımı için Enterprise’a geçmeniz önerilir."
                    : "Enterprise plan; kurumsal ihtiyaçlar, yüksek trafik ve özel destek gereksinimleri için en kapsamlı çözümümüzdür."
                }
                </p>
            </div>

            {isFree && (
              <button
                onClick={() => setShowUpgradeModal(true)}
                className="mt-6 w-full inline-flex items-center justify-center rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium py-2.5 transition-colors shadow-sm shadow-indigo-500/20"
              >
                Enterprise’a Geçiş Talebi
              </button>
            )}
          </div>

          {/* Kart 2: Hızlı kullanım özeti */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm flex flex-col h-full">
            <div className="flex items-center gap-2 mb-4">
                <Activity className="text-indigo-600 dark:text-indigo-400" size={20} />
                <h3 className="font-semibold text-slate-900 dark:text-white">Hızlı Bakış</h3>
            </div>

            {usage ? (
              <div className="space-y-4 flex-1">
                <div className="flex justify-between items-center p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
                  <span className="text-sm text-slate-600 dark:text-slate-400">Toplam Proje</span>
                  <span className="font-mono font-medium text-slate-900 dark:text-white">
                    {usage.projectsUsed} <span className="text-slate-400">/ {usage.maxProjects > 1000 ? '∞' : usage.maxProjects}</span>
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
                  <span className="text-sm text-slate-600 dark:text-slate-400">API Anahtarı</span>
                  <span className="font-mono font-medium text-slate-900 dark:text-white">
                    {usage.apiKeysUsed} <span className="text-slate-400">/ {usage.maxApiKeys > 1000 ? '∞' : usage.maxApiKeys}</span>
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
                  <span className="text-sm text-slate-600 dark:text-slate-400">Günlük İstek</span>
                  <span className="font-mono font-medium text-slate-900 dark:text-white">
                    {usage.dailyRequestsUsed.toLocaleString('tr-TR')} <span className="text-slate-400">/ {usage.dailyRequestsLimit.toLocaleString('tr-TR')}</span>
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
                  <span className="text-sm text-slate-600 dark:text-slate-400">Log Saklama</span>
                  <span className="font-mono font-medium text-slate-900 dark:text-white">
                    {usage.logRetentionDays} gün
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center text-sm text-slate-500">
                Yükleniyor...
              </div>
            )}
          </div>

          {/* Kart 3: Plan özeti (özellikler) */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm flex flex-col h-full">
            <div className="flex items-center gap-2 mb-4">
                <BarChart3 className="text-indigo-600 dark:text-indigo-400" size={20} />
                <h3 className="font-semibold text-slate-900 dark:text-white">Plan Özellikleri</h3>
            </div>
            
            <ul className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
              {[
                  "Sui üzerinde akıllı hesap kurtarma",
                  "Zincir içi kimlik & guardian yönetimi",
                  `Maksimum ${isFree ? '1' : 'sınırsız'} aktif proje`,
                  `${isFree ? '7' : '30+'} günlük log saklama süresi`,
                  `${isFree ? 'Sınırlı' : 'Yüksek'} rate limit kapasitesi`,
                  isFree ? "Topluluk desteği" : "Öncelikli SLA desteği"
              ].map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                      <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-indigo-500 flex-shrink-0"></div>
                      <span>{item}</span>
                  </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Ana tablo: Limitler karşılaştırma */}
        <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
          <div className="p-6 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Database className="text-indigo-600 dark:text-indigo-400" size={20} />
                Plan Limitleri (Karşılaştırmalı)
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Bu limitler kontrat ve backend üzerinde enforce edilir.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">
                  <th className="py-4 px-6 font-semibold">Özellik</th>
                  <th className="py-4 px-6 font-semibold">Free Plan</th>
                  <th className="py-4 px-6 font-semibold">Enterprise</th>
                  <th className="py-4 px-6 font-semibold">Açıklama</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                  <td className="py-4 px-6 font-medium text-slate-900 dark:text-white">Proje Sayısı</td>
                  <td className="py-4 px-6 text-slate-600 dark:text-slate-300">1 aktif proje</td>
                  <td className="py-4 px-6 text-indigo-600 dark:text-indigo-400 font-medium">Sınırsız</td>
                  <td className="py-4 px-6 text-slate-500 dark:text-slate-400 text-xs">
                    Free planda aynı anda yalnızca 1 OLAC projesi oluşturulabilir.
                  </td>
                </tr>
                <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                  <td className="py-4 px-6 font-medium text-slate-900 dark:text-white">API Anahtarı</td>
                  <td className="py-4 px-6 text-slate-600 dark:text-slate-300">3 adet</td>
                  <td className="py-4 px-6 text-indigo-600 dark:text-indigo-400 font-medium">Sınırsız</td>
                  <td className="py-4 px-6 text-slate-500 dark:text-slate-400 text-xs">
                    Her proje için oluşturulabilecek maksimum API anahtarı sayısı.
                  </td>
                </tr>
                <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                  <td className="py-4 px-6 font-medium text-slate-900 dark:text-white">Günlük API Limiti</td>
                  <td className="py-4 px-6 text-slate-600 dark:text-slate-300">10.000 istek</td>
                  <td className="py-4 px-6 text-indigo-600 dark:text-indigo-400 font-medium">Özel / Sınırsız</td>
                  <td className="py-4 px-6 text-slate-500 dark:text-slate-400 text-xs">
                    Limit aşıldığında 429 hatası döner. Enterprise'da proje bazlı ayarlanabilir.
                  </td>
                </tr>
                <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                  <td className="py-4 px-6 font-medium text-slate-900 dark:text-white">Log Saklama</td>
                  <td className="py-4 px-6 text-slate-600 dark:text-slate-300">7 gün</td>
                  <td className="py-4 px-6 text-indigo-600 dark:text-indigo-400 font-medium">30+ gün</td>
                  <td className="py-4 px-6 text-slate-500 dark:text-slate-400 text-xs">
                    API çağrı loglarının ve olay geçmişinin saklanma süresi.
                  </td>
                </tr>
                <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                  <td className="py-4 px-6 font-medium text-slate-900 dark:text-white">Guardian Limiti</td>
                  <td className="py-4 px-6 text-slate-600 dark:text-slate-300">3 guardian</td>
                  <td className="py-4 px-6 text-indigo-600 dark:text-indigo-400 font-medium">Sınırsız</td>
                  <td className="py-4 px-6 text-slate-500 dark:text-slate-400 text-xs">
                    Tek bir akıllı hesap için tanımlanabilecek maksimum guardian sayısı.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {isFree && (
            <div className="bg-indigo-50 dark:bg-indigo-900/20 p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <p className="font-semibold text-indigo-900 dark:text-indigo-200">
                  Limitlere yaklaşmaya başladınız mı?
                </p>
                <p className="text-sm text-indigo-700 dark:text-indigo-300 mt-1">
                  Daha yüksek trafik, uzun log saklama süresi ve ekip yönetimi için Enterprise planımıza geçebilirsiniz.
                </p>
              </div>
              <button
                onClick={() => setShowUpgradeModal(true)}
                className="whitespace-nowrap px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm transition-colors shadow-lg shadow-indigo-500/20"
              >
                Enterprise Talebi Oluştur
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Enterprise talep modali */}
      <UpgradeRequestModal
        open={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        username={username || ""}
      />
    </div>
  );
};
