import { Box, UserCheck, Sliders, Lock, Zap, Code2 } from 'lucide-react';

const Features = () => {
  const features = [
    {
      title: "Modüler Mimari",
      description: "Registry, Roles, Permissions, Guardians ve Timelock modülleri birbirinden bağımsız ama birlikte uyumlu çalışır. İhtiyacın olan bileşenleri seç.",
      icon: <Box className="h-6 w-6 text-blue-600" />
    },
    {
      title: "Guardian Tabanlı Sosyal Kurtarma",
      description: "Cüzdan kaybı durumunda, önceden tanımlanmış guardian'ların onayıyla hesap kurtarmayı zincir üstü kurallarla otomatikleştirir.",
      icon: <UserCheck className="h-6 w-6 text-purple-600" />
    },
    {
      title: "İnce Taneli Yetkilendirme",
      description: "Her rol için spesifik izinler tanımlanabilir. 'Admin her şeyi yapar' modelinden, kurumsal ve güvenli erişim politikalarına geçiş yapın.",
      icon: <Sliders className="h-6 w-6 text-teal-600" />
    },
    {
      title: "Zaman Kilitli Operasyonlar",
      description: "Büyük değişiklikler veya kritik yetki devri işlemleri için gecikme (timelock) tanımlayarak ekstra güvenlik katmanı ekler.",
      icon: <Lock className="h-6 w-6 text-orange-600" />
    },
    {
      title: "Sui & Move 2024 Uyumlu",
      description: "OLAC, Sui'nin resmi framework'ü ve Move 2024 edition ile derlenecek şekilde tasarlanmıştır. Modern dil özelliklerinden yararlanır.",
      icon: <Zap className="h-6 w-6 text-yellow-600" />
    },
    {
      title: "Açık Kaynak ve Geliştirici Dostu",
      description: "Kod tabanı modüler, okunabilir ve geliştirici deneyimi düşünülerek tasarlanmıştır. Örnek akışlar ve rehberler ile gelir.",
      icon: <Code2 className="h-6 w-6 text-pink-600" />
    }
  ];

  return (
    <section id="features" className="py-24 bg-white dark:bg-slate-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-4">
            Neden OLAC?
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Sui ekosistemindeki en kapsamlı erişim kontrol çözümü.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div key={index} className="group p-8 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 hover:shadow-lg hover:border-blue-200 dark:hover:border-blue-800 transition-all duration-300">
              <div className="w-12 h-12 bg-white dark:bg-slate-800 rounded-xl flex items-center justify-center shadow-sm mb-6 group-hover:scale-110 transition-transform duration-300">
                {feature.icon}
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">
                {feature.title}
              </h3>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;

