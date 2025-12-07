'use client';

import React, { useEffect, useState } from "react";
import { Loader2, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Plan } from "@/lib/types/plan";

interface MeResponse {
  username: string;
  plan: Plan;
}

export default function PricingPage() {
  const [currentPlan, setCurrentPlan] = useState<Plan | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMe = async () => {
      try {
        // Oturum açmış kullanıcı var mı kontrol et
        const username = localStorage.getItem('olac_current_user');
        
        if (!username) {
            setCurrentPlan(null);
            return;
        }

        const res = await fetch(`/api/me?username=${username}`);
        if (!res.ok) {
            setCurrentPlan(null);
            return;
        }
        
        const data: MeResponse = await res.json();
        setCurrentPlan(data.plan);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };

    fetchMe();
  }, []);

  const handleSelectFree = () => {
    window.location.href = "/user";
  };

  const handleContactEnterprise = () => {
    window.location.href = "mailto:contact@olac.app?subject=OLAC%20Enterprise%20Talebi";
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white font-sans selection:bg-indigo-500/30">
        
      {/* Basit Navbar */}
      <nav className="border-b border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 font-bold text-xl tracking-tight">
                <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">O</div>
                <span>OLAC</span>
            </Link>
            <div className="flex items-center gap-4">
                {currentPlan ? (
                    <Link href="/user" className="text-sm font-medium hover:text-indigo-500 transition-colors">
                        Dashboard'a Dön
                    </Link>
                ) : (
                    <Link href="/login" className="text-sm font-medium hover:text-indigo-500 transition-colors">
                        Giriş Yap
                    </Link>
                )}
            </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 py-16 space-y-12">
        {/* Hero */}
        <header className="text-center space-y-6 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 text-xs font-mono px-3 py-1 rounded-full border border-indigo-200 dark:border-indigo-900 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
            </span>
            OLAC • Sui Hesap Soyutlama Erişim Katmanı
          </div>
          
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900 dark:text-white">
            <span className="text-emerald-600 dark:text-emerald-400">Free</span> plan ile başlayın,
            <br className="hidden md:block" />
            ihtiyacınız olduğunda <span className="text-indigo-600 dark:text-indigo-400">Enterprise</span>'a geçin.
          </h1>
          
          <p className="text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
            OLAC, Sui üzerindeki akıllı sözleşmelerinize güvenli, loglanabilir
            ve role-based bir erişim katmanı sağlar. Küçük projeler için ücretsiz başlayın, 
            büyüdüğünüzde limitleri kaldırın.
          </p>

          <div className="h-6 flex justify-center items-center">
            {loading ? (
                <Loader2 className="animate-spin text-slate-400" size={16} />
            ) : currentPlan && (
                <div className="text-sm px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                    Aktif planınız: <span className="font-bold text-indigo-600 dark:text-indigo-400 uppercase">{currentPlan}</span>
                </div>
            )}
          </div>
        </header>

        {/* Plan kartları */}
        <div className="grid gap-8 md:grid-cols-2 max-w-5xl mx-auto">
          {/* FREE PLAN */}
          <div className={`relative flex flex-col p-8 rounded-3xl border-2 transition-all duration-300 ${currentPlan === 'FREE' ? 'border-emerald-500 ring-4 ring-emerald-500/10 bg-white dark:bg-slate-900' : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-emerald-500/50 hover:shadow-xl hover:shadow-emerald-500/5'}`}>
            {currentPlan === 'FREE' && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-emerald-500 text-white text-xs font-bold rounded-full shadow-lg shadow-emerald-500/20">
                    MEVCUT PLANINIZ
                </div>
            )}
            
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Free Plan</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 h-10">
                Tek geliştiriciler ve PoC aşamasındaki projeler için ideal başlangıç noktası.
              </p>
            </div>

            <div className="mb-8 flex items-baseline gap-1">
              <span className="text-4xl font-extrabold text-slate-900 dark:text-white">₺0</span>
              <span className="text-slate-500 dark:text-slate-400">/ ay</span>
            </div>

            <ul className="space-y-4 text-sm text-slate-600 dark:text-slate-300 mb-8 flex-1">
              {[
                { title: "2 Proje Limiti", desc: "Her proje için OLAC üzerinden Sui hesap erişimi." },
                { title: "2 API Anahtarı", desc: "Proje başına frontend/backend ayrımı." },
                { title: "60 İstek / Dakika", desc: "MVP ve test süreçleri için yeterli trafik." },
                { title: "Temel Loglama", desc: "7 günlük geçmiş ve basit grafikler." },
                { title: "Standart Endpointler", desc: "Tüm temel hesap ve guardian fonksiyonları." },
                { title: "E-posta Desteği", desc: "Topluluk ve mail üzerinden destek." },
              ].map((item, i) => (
                <li key={i} className="flex gap-3">
                    <div className="mt-1 w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center flex-shrink-0">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                    </div>
                    <div>
                        <span className="font-semibold text-slate-900 dark:text-white block">{item.title}</span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">{item.desc}</span>
                    </div>
                </li>
              ))}
            </ul>

            <button
              onClick={handleSelectFree}
              disabled={currentPlan === 'FREE'}
              className="w-full py-4 rounded-xl font-semibold text-sm transition-all shadow-sm border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/10 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900/20 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {currentPlan === 'FREE' ? 'Zaten Bu Plandasınız' : 'Hemen Başla'}
            </button>
          </div>

          {/* ENTERPRISE PLAN */}
          <div className={`relative flex flex-col p-8 rounded-3xl border-2 transition-all duration-300 ${currentPlan === 'ENTERPRISE' ? 'border-indigo-500 ring-4 ring-indigo-500/10 bg-slate-50 dark:bg-slate-800/50' : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/30 hover:border-indigo-500/50 hover:shadow-xl hover:shadow-indigo-500/5'}`}>
             {currentPlan === 'ENTERPRISE' && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-indigo-500 text-white text-xs font-bold rounded-full shadow-lg shadow-indigo-500/20">
                    MEVCUT PLANINIZ
                </div>
            )}
            
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Enterprise</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 h-10">
                Kurumsal ekipler, yüksek trafik ve özel entegrasyon gereksinimleri için.
              </p>
            </div>

            <div className="mb-8 flex items-baseline gap-1">
              <span className="text-4xl font-extrabold text-slate-900 dark:text-white">Özel</span>
              <span className="text-slate-500 dark:text-slate-400">/ teklif</span>
            </div>

            <ul className="space-y-4 text-sm text-slate-600 dark:text-slate-300 mb-8 flex-1">
              {[
                { title: "Sınırsız Proje & Key", desc: "Tüm ekipler ve servisler için ayrı erişim." },
                { title: "1000+ İstek / Dakika", desc: "Yüksek ölçekli trafik için özelleştirilebilir limitler." },
                { title: "Gelişmiş Denetim", desc: "30+ gün log saklama, detaylı filtreler ve export." },
                { title: "Özel Deployment", desc: "VPC içi veya dedike kurulum seçenekleri." },
                { title: "SLA & Öncelikli Destek", desc: "Sözleşmeli yanıt süreleri ve teknik danışmanlık." },
                { title: "Takım Yönetimi", desc: "RBAC, çoklu admin ve gelişmiş yetkilendirme." },
              ].map((item, i) => (
                <li key={i} className="flex gap-3">
                    <div className="mt-1 w-5 h-5 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center flex-shrink-0">
                        <div className="w-1.5 h-1.5 rounded-full bg-indigo-500"></div>
                    </div>
                    <div>
                        <span className="font-semibold text-slate-900 dark:text-white block">{item.title}</span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">{item.desc}</span>
                    </div>
                </li>
              ))}
            </ul>

            <button
              onClick={handleContactEnterprise}
              className="w-full py-4 rounded-xl font-semibold text-sm transition-all shadow-lg shadow-indigo-500/20 bg-indigo-600 hover:bg-indigo-700 text-white hover:shadow-indigo-500/30"
            >
              Bizimle İletişime Geçin
            </button>
          </div>
        </div>

        {/* Info Block */}
        <div className="max-w-3xl mx-auto mt-16 p-6 rounded-2xl bg-slate-100 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 text-center">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-2">Nasıl çalışır?</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                OLAC'a kayıt olduğunuzda otomatik olarak <span className="font-medium text-emerald-600 dark:text-emerald-400">Free</span> plan ile başlarsınız. 
                Hiçbir kredi kartı bilgisi gerekmez. Projeleriniz büyüdüğünde ve limitler yetmediğinde, 
                verileriniz kaybolmadan <span className="font-medium text-indigo-600 dark:text-indigo-400">Enterprise</span> plana geçiş yapabilirsiniz.
            </p>
            <div className="text-xs text-slate-500">
                Sorularınız için: <a href="mailto:contact@olac.app" className="text-indigo-600 dark:text-indigo-400 hover:underline">contact@olac.app</a>
            </div>
        </div>
      </div>
    </div>
  );
}
