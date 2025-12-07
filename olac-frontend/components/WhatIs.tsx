import { Shield, Users, Key, Clock } from 'lucide-react';

const WhatIs = () => {
  const items = [
    {
      icon: <Users className="h-6 w-6 text-blue-600" />,
      text: "Hesapları ve kimlikleri kayıt altına alan bir Registry katmanı."
    },
    {
      icon: <Key className="h-6 w-6 text-purple-600" />,
      text: "Rol ve yetkileri yöneten Roles & Permissions modülleri."
    },
    {
      icon: <Shield className="h-6 w-6 text-teal-600" />,
      text: "Çok taraflı onay ve sosyal kurtarma için Guardians modülü."
    },
    {
      icon: <Clock className="h-6 w-6 text-orange-600" />,
      text: "İşlemleri güvenceye alan Timelock yapıları."
    }
  ];

  return (
    <section className="py-24 bg-white dark:bg-slate-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-6">
              OLAC Nedir?
            </h2>
            <p className="text-lg text-slate-600 dark:text-slate-300 mb-8 leading-relaxed">
              OLAC (On-chain Access Control), zincir üzerindeki uygulamalar için roller, izinler, guardian'lar ve zaman kilitleri ile çalışan bir erişim kontrol katmanıdır.
              <br /><br />
              Geliştiricilere; hesap sahipliği, yetkilendirme, çok imzalı onay akışları ve sosyal kurtarma senaryolarını, tek bir modüler paketle yönetme imkânı sağlar.
            </p>
            
            <div className="space-y-6">
              {items.map((item, idx) => (
                <div key={idx} className="flex items-start gap-4">
                  <div className="flex-shrink-0 p-2 bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-100 dark:border-slate-800">
                    {item.icon}
                  </div>
                  <p className="mt-2 text-slate-700 dark:text-slate-300 font-medium">
                    {item.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
          
          <div className="relative lg:pl-10">
            <div className="relative rounded-2xl bg-slate-900 p-8 shadow-2xl border border-slate-800">
              <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full blur-2xl opacity-50"></div>
              <div className="relative z-10 space-y-4 font-mono text-sm">
                <div className="flex items-center gap-2 text-slate-400 mb-4">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  <span className="ml-2">Move 2024 Edition</span>
                </div>
                
                <div className="text-purple-400">module <span className="text-blue-400">olac::guardians</span> <span className="text-slate-300">{`{`}</span></div>
                <div className="pl-4 text-slate-300">
                  <span className="text-purple-400">public struct</span> <span className="text-yellow-400">GuardianSet</span> <span className="text-purple-400">has</span> <span className="text-blue-400">key</span>, <span className="text-blue-400">store</span> <span className="text-slate-300">{`{`}</span>
                </div>
                <div className="pl-8 text-slate-300">
                  <span className="text-slate-400">id:</span> <span className="text-yellow-400">UID</span>,
                </div>
                <div className="pl-8 text-slate-300">
                  <span className="text-slate-400">guardians:</span> <span className="text-yellow-400">vector</span>&lt;<span className="text-yellow-400">address</span>&gt;,
                </div>
                <div className="pl-8 text-slate-300">
                  <span className="text-slate-400">threshold:</span> <span className="text-yellow-400">u64</span>,
                </div>
                <div className="pl-4 text-slate-300">{`}`}</div>
                <div className="text-slate-300">{`}`}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default WhatIs;

