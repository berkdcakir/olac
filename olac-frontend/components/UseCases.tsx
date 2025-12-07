import { Wallet, Landmark, Users2, Building2 } from 'lucide-react';

const UseCases = () => {
  const cases = [
    {
      title: "Cüzdanlar ve Hesap Yönetimi",
      description: "Kullanıcı cüzdanlarına guardian eklemek, sosyal kurtarma senaryolarını yönetmek ve çok seviyeli roller tanımlamak için.",
      icon: <Wallet className="h-8 w-8 text-blue-500" />
    },
    {
      title: "Protokoller ve DeFi",
      description: "Protokol parametrelerini, upgrade yetkilerini ve fon hareketlerini rollere ve timelock'lara bağlayarak yönetişimi güvenceye alın.",
      icon: <Landmark className="h-8 w-8 text-purple-500" />
    },
    {
      title: "DAO'lar ve Topluluklar",
      description: "Farklı DAO rollerini spesifik izinlerle tanımlayabilir, kritik oylamalar için guardian ve timelock yapıları ekleyebilirsiniz.",
      icon: <Users2 className="h-8 w-8 text-teal-500" />
    },
    {
      title: "Kurumsal Entegrasyonlar",
      description: "On-chain erişim kontrolünü, off-chain sistemlerinizdeki rol ve yetki modelleriyle hizalayarak hibrit çözümler üretin.",
      icon: <Building2 className="h-8 w-8 text-orange-500" />
    }
  ];

  return (
    <section id="use-cases" className="py-24 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-4">
            Nerelerde Kullanabilirsiniz?
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
          {cases.map((item, index) => (
            <div key={index} className="flex gap-6 items-start p-6 rounded-2xl bg-white dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-slate-700">
              <div className="flex-shrink-0 p-4 bg-slate-50 dark:bg-slate-900 rounded-xl">
                {item.icon}
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
                  {item.title}
                </h3>
                <p className="text-slate-600 dark:text-slate-400">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default UseCases;

