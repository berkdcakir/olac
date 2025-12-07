import { UserPlus, Settings, ShieldCheck, Lock } from 'lucide-react';

const HowItWorks = () => {
  const steps = [
    {
      id: 1,
      title: "Kayıt: Registry ile Başlangıç",
      description: "Kullanıcılar ve varlıklar, olac_registry modülü üzerinden sisteme kaydedilir. Bu kayıt, daha sonra atanacak roller ve guardian'lar için temel referans noktasıdır.",
      icon: <UserPlus className="h-6 w-6 text-white" />,
      color: "bg-blue-600"
    },
    {
      id: 2,
      title: "Roller ve İzinler Tanımla",
      description: "olac_roles ve olac_permissions modülleri ile her hesap için roller (örneğin ADMIN) ve bu rollere bağlı izinler tanımlanır. Kimin ne yapabileceği netleşir.",
      icon: <Settings className="h-6 w-6 text-white" />,
      color: "bg-purple-600"
    },
    {
      id: 3,
      title: "Guardian'lar ve Kurtarma Akışı",
      description: "olac_guardians modülü ile güvenilir guardian'lar eklenir. Hesap erişimi kaybolduğunda guardian'lar devreye girer, onay toplar ve kurtarma sürecini başlatır.",
      icon: <ShieldCheck className="h-6 w-6 text-white" />,
      color: "bg-teal-600"
    },
    {
      id: 4,
      title: "Zaman Kilidi ile Güvence",
      description: "Kritik işlemler olac_timelock ile belirli bir süre kilitlenebilir. Bu gecikme penceresi, hatalı veya kötü niyetli işlemlere karşı reaksiyon süresi sağlar.",
      icon: <Lock className="h-6 w-6 text-white" />,
      color: "bg-orange-600"
    }
  ];

  return (
    <section id="how-it-works" className="py-24 bg-slate-50 dark:bg-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-4">
            Nasıl Çalışır?
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Tüm bu akış, Sui'nin nesne modeli ve Move'un güçlü tip sistemi ile zincir üzerinde garanti edilir.
          </p>
        </div>

        <div className="relative">
          {/* Connector Line */}
          <div className="hidden md:block absolute left-1/2 transform -translate-x-1/2 h-full w-0.5 bg-slate-200 dark:bg-slate-800"></div>

          <div className="space-y-12 md:space-y-24">
            {steps.map((step, index) => (
              <div key={step.id} className={`relative flex flex-col md:flex-row items-center ${index % 2 === 0 ? 'md:flex-row-reverse' : ''}`}>
                {/* Step Number/Icon - Center */}
                <div className="absolute left-1/2 transform -translate-x-1/2 flex items-center justify-center w-12 h-12 rounded-full bg-white dark:bg-slate-900 border-4 border-slate-100 dark:border-slate-800 z-10 shadow-sm mb-4 md:mb-0">
                  <div className={`w-full h-full rounded-full flex items-center justify-center ${step.color} bg-opacity-10`}>
                    <span className={`text-sm font-bold ${step.color.replace('bg-', 'text-')}`}>{step.id}</span>
                  </div>
                </div>

                {/* Content Card */}
                <div className="w-full md:w-1/2 px-4 md:px-12 text-center md:text-left">
                  <div className={`bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 hover:shadow-md transition-shadow ${index % 2 === 0 ? 'md:mr-8' : 'md:ml-8'}`}>
                    <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl ${step.color} mb-6`}>
                      {step.icon}
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">
                      {step.title}
                    </h3>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>
                
                {/* Empty side for layout balance */}
                <div className="w-full md:w-1/2"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;

