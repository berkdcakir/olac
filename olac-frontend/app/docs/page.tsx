import Link from 'next/link';
import { ArrowLeft, FileText, Shield, Layers, Lock, Book, Settings, Code2, Box, Key, UserCheck, Clock, Globe } from 'lucide-react';

export default function Docs() {
  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors">
              <ArrowLeft size={20} />
            </Link>
            <span className="font-bold text-xl tracking-tight">OLAC Dokümantasyon</span>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:flex lg:gap-16">
        {/* Sidebar Navigation */}
        <aside className="hidden lg:block w-64 flex-shrink-0 sticky top-24 h-[calc(100vh-8rem)] overflow-y-auto pr-4">
          <nav className="space-y-2">
             <div className="pb-2">
               <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 pl-3">Giriş</p>
               <NavLink href="#genel-bakis" icon={<FileText size={16} />}>Genel Bakış</NavLink>
               <NavLink href="#icerik" icon={<Book size={16} />}>İçerik Listesi</NavLink>
             </div>
             <div className="pb-2">
               <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 pl-3">Teknik</p>
               <NavLink href="#mimari" icon={<Layers size={16} />}>Protokol Mimarisi</NavLink>
               <NavLink href="#moduller" icon={<Code2 size={16} />}>Modüller & Detaylar</NavLink>
               <NavLink href="#dagitim" icon={<Globe size={16} />}>Dağıtım Rehberi</NavLink>
               <NavLink href="#guvenlik" icon={<Shield size={16} />}>Güvenlik Modeli</NavLink>
             </div>
             <div className="pb-2">
               <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 pl-3">Kullanım</p>
               <NavLink href="#admin-kilavuzu" icon={<Settings size={16} />}>Admin Kılavuzu</NavLink>
               <NavLink href="#sss" icon={<Box size={16} />}>SSS</NavLink>
             </div>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0 pb-24">
          
          {/* Genel Bakış */}
          <section id="genel-bakis" className="mb-16 scroll-mt-24">
            <h1 className="text-4xl font-extrabold mb-6 text-slate-900 dark:text-white">OLAC Resmi Dokümantasyon</h1>
            <div className="prose prose-lg dark:prose-invert max-w-none">
              <p className="lead text-xl text-slate-600 dark:text-slate-300">
                OLAC (On-Chain Logic Access Control), Sui blockchain üzerinde geliştirilen, rol yönetimi, yetki kontrolü, zaman kilidi (timelock) ve çoklu guardian (hesap kurtarma) mekanizmalarını tek bir protokol altında toplayan bir erişim kontrol sistemidir.
              </p>
              
              <div className="bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500 p-6 my-8 rounded-r-lg">
                <h3 className="text-blue-800 dark:text-blue-200 font-bold text-lg mb-2 mt-0">Amaç</h3>
                <p className="mb-0 text-blue-700 dark:text-blue-300">
                  Web3 uygulamaları, cüzdanlar, kurum içi paneller ve DAO uygulamaları için güvenli, modüler, denetlenebilir erişim altyapısı sağlamak.
                </p>
              </div>

              <h3 className="font-bold mt-8 mb-4">Temel Özellikler</h3>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 list-none pl-0">
                {[
                  "Rol tabanlı erişim kontrolü (RBAC)",
                  "Her role özel permission (izin) üretimi",
                  "Guardian tabanlı hesap kurtarma",
                  "Timelock ile işlem gecikmesi ve güvenlik",
                  "Binding mekanizması ile uygulama → protokol bağlama",
                  "Yüksek performans ve düşük gas maliyeti"
                ].map((item, i) => (
                  <li key={i} className="flex items-center bg-slate-50 dark:bg-slate-900 p-3 rounded-lg border border-slate-100 dark:border-slate-800 m-0">
                    <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <hr className="border-slate-200 dark:border-slate-800 my-12" />

          {/* İçerik Listesi */}
          <section id="icerik" className="mb-16 scroll-mt-24">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <Book className="text-purple-500" />
              📂 Dokümantasyon İçeriği
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                "Protokol Mimarisi", "Modüllerin Açıklaması", "Roller ve Yetkiler", 
                "Guardian Sistemi", "Timelock Mekanizması", "Bağlantı (Binding) Katmanı",
                "Dağıtım Rehberi", "Admin Paneli Kullanım Kılavuzu", "Güvenlik Modeli", "Sık Sorulan Sorular (SSS)"
              ].map((item, i) => (
                <div key={i} className="flex items-center p-3 text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-900 rounded border border-slate-200 dark:border-slate-800 shadow-sm">
                  <span className="text-slate-300 mr-3">{(i + 1).toString().padStart(2, '0')}</span>
                  {item}
                </div>
              ))}
            </div>
          </section>

          <hr className="border-slate-200 dark:border-slate-800 my-12" />

          {/* Mimarisi */}
          <section id="mimari" className="mb-16 scroll-mt-24">
            <h2 className="text-3xl font-bold mb-8 flex items-center gap-3">
              <Layers className="text-blue-500" />
              🏗️ 1. Protokol Mimarisi
            </h2>
            <p className="text-lg mb-6 text-slate-600 dark:text-slate-300">OLAC dört ana çekirdek modülden oluşur:</p>
            
            <div className="space-y-6">
              {[
                { title: "1) Roller (Roles Module)", desc: "Kullanıcıların sistemde hangi seviyede erişime sahip olduğunu belirler." },
                { title: "2) Yetkiler (Permissions Module)", desc: "Her rolün hangi işlemleri yapabileceğini tanımlar." },
                { title: "3) Guardian Sistemi (Guardians Module)", desc: "Hesap kurtarma, yetki devri ve çoklu onay mekanizmalarını sağlar." },
                { title: "4) Timelock (Timelock Module)", desc: "Kritik işlemlere gecikme ekleyerek güvenliği artırır." },
                { title: "5) Bağlantı Katmanı (Bindings Module)", desc: "Uygulama tarafındaki davranışları OLAC mantığına bağlar." }
              ].map((mod, i) => (
                <div key={i} className="p-6 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
                  <h3 className="font-bold text-xl mb-2 text-slate-900 dark:text-white">{mod.title}</h3>
                  <p className="text-slate-600 dark:text-slate-400">{mod.desc}</p>
                </div>
              ))}
            </div>
          </section>

          <hr className="border-slate-200 dark:border-slate-800 my-12" />

          {/* Modüller */}
          <section id="moduller" className="mb-16 scroll-mt-24">
            <h2 className="text-3xl font-bold mb-8 flex items-center gap-3">
              <Code2 className="text-teal-500" />
              🧩 2. Modüller ve Teknik Detaylar
            </h2>

            {/* Roller */}
            <div className="mb-12">
              <h3 className="text-2xl font-bold mb-4 text-slate-900 dark:text-white">Roller Modülü</h3>
              <p className="mb-4 font-medium text-slate-700 dark:text-slate-300">Amaç: Kullanıcı rollerini yönetmek.</p>
              <p className="mb-4 text-slate-600 dark:text-slate-400">Roller sistemde tekil bir “kimlik seviyesi” görevi görür.</p>
              
              <div className="bg-slate-900 text-slate-200 p-4 rounded-lg font-mono text-sm mb-4 overflow-x-auto">
                <p className="text-purple-400 mb-2">// Temel fonksiyonlar:</p>
                <p>create_role</p>
                <p>assign_role</p>
                <p>revoke_role</p>
                <p>has_role</p>
              </div>
              <p className="text-sm text-slate-500">Örnek roller: "admin", "moderator", "support", "viewer"</p>
            </div>

            {/* Yetkiler */}
            <div className="mb-12">
              <h3 className="text-2xl font-bold mb-4 text-slate-900 dark:text-white">Yetkiler Modülü</h3>
              <p className="mb-4 font-medium text-slate-700 dark:text-slate-300">Amaç: Rollere bağlı işlem yetkileri oluşturmak.</p>
              <ul className="list-disc list-inside space-y-2 text-slate-600 dark:text-slate-400 mb-4">
                <li>Her permission benzersizdir.</li>
                <li>Bir rolün hangi fonksiyonları çalıştırabileceğini belirler.</li>
                <li>Binding sistemi ile backend + akıllı kontrat davranışına bağlanır.</li>
              </ul>
              <div className="bg-slate-900 text-slate-200 p-4 rounded-lg font-mono text-sm overflow-x-auto">
                <p className="text-purple-400 mb-2">// Fonksiyonlar:</p>
                <p>create_permission</p>
                <p>bind_permission</p>
                <p>unbind_permission</p>
                <p>check_permission</p>
              </div>
            </div>

            {/* Guardian */}
            <div className="mb-12">
              <h3 className="text-2xl font-bold mb-4 text-slate-900 dark:text-white">Guardian Modülü</h3>
              <p className="mb-4 font-medium text-slate-700 dark:text-slate-300">Amaç: Hesap kurtarmayı on-chain şekilde güvenli hale getirmek.</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                <div className="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200 dark:border-slate-800">
                  <h4 className="font-bold mb-2">Yetkiler</h4>
                  <ul className="text-sm space-y-1 text-slate-600 dark:text-slate-400">
                    <li>• Guardian ekleme/kaldırma</li>
                    <li>• Recovery isteği başlatma</li>
                    <li>• Guardian onayı</li>
                    <li>• Son aşamada hesaba erişim devri</li>
                  </ul>
                </div>
                <div className="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200 dark:border-slate-800">
                  <h4 className="font-bold mb-2">Kullanım Alanı</h4>
                  <ul className="text-sm space-y-1 text-slate-600 dark:text-slate-400">
                    <li>• Şirket cüzdanları</li>
                    <li>• DAO treasuries</li>
                    <li>• Kurumsal login sistemleri</li>
                    <li>• Admin hesapları</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Timelock & Binding */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-2xl font-bold mb-4 text-slate-900 dark:text-white">Timelock Modülü</h3>
                <p className="mb-4 text-slate-600 dark:text-slate-400">Yüksek riskli işlemlerin anında gerçekleşmesini engeller.</p>
                <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded border border-orange-100 dark:border-orange-800 mb-4">
                  <p className="text-sm font-medium text-orange-800 dark:text-orange-200">Örnek:</p>
                  <p className="text-sm text-orange-700 dark:text-orange-300">Admin rolleri değişsin → 24 saat beklet</p>
                </div>
                <div className="bg-slate-900 text-slate-200 p-4 rounded-lg font-mono text-sm">
                  <p>schedule_action</p>
                  <p>cancel_action</p>
                  <p>execute_action</p>
                </div>
              </div>
              <div>
                <h3 className="text-2xl font-bold mb-4 text-slate-900 dark:text-white">Binding Modülü</h3>
                <p className="mb-4 text-slate-600 dark:text-slate-400">Uygulamadaki işlem mantığı ile protokol arasındaki köprü.</p>
                <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded border border-slate-200 dark:border-slate-800">
                  <p className="text-sm font-medium mb-2">Akış:</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Frontend / Backend → OLAC Permission Sistemi</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">"Admin panelde butona bastı → On-chain permission check çalışır"</p>
                </div>
              </div>
            </div>
          </section>

          <hr className="border-slate-200 dark:border-slate-800 my-12" />

          {/* Dağıtım */}
          <section id="dagitim" className="mb-16 scroll-mt-24">
            <h2 className="text-3xl font-bold mb-8 flex items-center gap-3">
              <Globe className="text-indigo-500" />
              🚀 3. Dağıtım Rehberi
            </h2>
            <div className="bg-slate-900 text-slate-200 p-6 rounded-xl">
              <p className="text-slate-400 mb-4"># Gereken araçlar: Sui CLI, Move Compiler, suiup</p>
              <div className="space-y-4 font-mono text-sm">
                <div>
                  <p className="text-green-400"># 1. Kaynak kodu hazırlayın</p>
                  <p>sui move build</p>
                </div>
                <div>
                  <p className="text-green-400"># 2. Deploy edin</p>
                  <p>sui client publish --gas-budget 20000000</p>
                </div>
                <div>
                  <p className="text-yellow-400"># Not: Oluşan modül adreslerini frontend/backend’e işleyin.</p>
                </div>
              </div>
            </div>
          </section>

          <hr className="border-slate-200 dark:border-slate-800 my-12" />

          {/* Güvenlik */}
          <section id="guvenlik" className="mb-16 scroll-mt-24">
            <h2 className="text-3xl font-bold mb-8 flex items-center gap-3">
              <Shield className="text-red-500" />
              🛡️ 4. Güvenlik Modeli
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { title: "Rol bazlı erişim kontrolü", desc: "Kullanıcı tek bir rol ile değil, birden fazla rol kombinasyonu ile tanımlanabilir." },
                { title: "Permission bazlı işlem denetimi", desc: "Her fonksiyonun izni ayrı ID ile kontrol edilir." },
                { title: "Timelock güvenlik bariyeri", desc: "Kritik işlemler gecikme sonrasında gerçekleşir." },
                { title: "Guardian tabanlı kurtarma", desc: "Multi-signature benzeri güvenlik sağlar." },
                { title: "On-chain enforce (zorlama)", desc: "Kimse protokolü aşamaz." }
              ].map((item, i) => (
                <div key={i} className="flex gap-4 p-4 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
                   <div className="mt-1 text-green-500"><Shield size={20} /></div>
                   <div>
                     <h4 className="font-bold text-slate-900 dark:text-white">{item.title}</h4>
                     <p className="text-sm text-slate-600 dark:text-slate-400">{item.desc}</p>
                   </div>
                </div>
              ))}
            </div>
          </section>

          <hr className="border-slate-200 dark:border-slate-800 my-12" />

          {/* SSS */}
          <section id="sss" className="mb-16 scroll-mt-24">
            <h2 className="text-3xl font-bold mb-8 flex items-center gap-3">
              <Box className="text-pink-500" />
              ❓ 5. Sık Sorulan Sorular
            </h2>
            <div className="space-y-6">
              <div className="bg-slate-50 dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800">
                <h4 className="font-bold text-lg mb-2">S: OLAC sadece kurumsal kullanım için mi?</h4>
                <p className="text-slate-600 dark:text-slate-400">Hayır. Cüzdan, dapp, panel, DAO tüm sistemlerde çalışır.</p>
              </div>
              <div className="bg-slate-50 dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800">
                <h4 className="font-bold text-lg mb-2">S: Modüler mi?</h4>
                <p className="text-slate-600 dark:text-slate-400">Evet. İstersen sadece Roller modülünü bile kullanabilirsin.</p>
              </div>
            </div>
          </section>

          <hr className="border-slate-200 dark:border-slate-800 my-12" />

          {/* Admin Kılavuzu */}
          <section id="admin-kilavuzu" className="mb-16 scroll-mt-24">
            <h2 className="text-3xl font-bold mb-8 flex items-center gap-3">
              <Settings className="text-gray-500" />
              🧭 6. Admin Paneli Kullanım Kılavuzu (MVP)
            </h2>
            
            <div className="bg-blue-50 dark:bg-blue-900/20 p-6 rounded-xl border border-blue-200 dark:border-blue-800 mb-8">
              <h3 className="font-bold text-lg text-blue-900 dark:text-blue-100 mb-4">Giriş Bilgileri (MVP)</h3>
              <div className="grid grid-cols-2 gap-4 max-w-md">
                <div className="bg-white dark:bg-slate-900 p-3 rounded border border-blue-100 dark:border-blue-900">
                  <span className="text-xs text-slate-500 uppercase">Kullanıcı Adı</span>
                  <p className="font-mono font-bold">admin</p>
                </div>
                <div className="bg-white dark:bg-slate-900 p-3 rounded border border-blue-100 dark:border-blue-900">
                  <span className="text-xs text-slate-500 uppercase">Şifre</span>
                  <p className="font-mono font-bold">12345</p>
                </div>
              </div>
              <p className="text-sm text-blue-700 dark:text-blue-300 mt-4">
                Bu bilgiler frontend config dosyasına gömülüdür. MVP'de değiştirilemez.
              </p>
            </div>

            <div className="space-y-8">
              <div>
                <h3 className="text-xl font-bold mb-4">Admin Paneli Fonksiyonları</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[
                    { title: "Rol Yönetimi", items: ["Yeni rol oluştur", "Kullanıcıya rol ata/kaldır", "Yetkileri gör"] },
                    { title: "Permission Yönetimi", items: ["Permission oluştur", "Role bağlama", "İzinleri listeleme"] },
                    { title: "Guardian Yönetimi", items: ["Guardian ekleme/kaldırma", "Kurtarma isteği başlatma", "Onay süreci"] },
                    { title: "Timelock Yönetimi", items: ["Gecikme süresi ayarla", "Bekleyen işlemler", "İptal/Yürüt"] },
                    { title: "Binding Ayarları", items: ["Frontend/Backend eşleme", "Erişim seviyeleri tanımla"] }
                  ].map((panel, i) => (
                    <div key={i} className="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm hover:border-blue-300 transition-colors">
                      <h4 className="font-bold text-blue-600 dark:text-blue-400 mb-3">{panel.title}</h4>
                      <ul className="list-disc list-inside text-sm text-slate-600 dark:text-slate-400 space-y-1">
                        {panel.items.map((item, j) => (
                          <li key={j}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

        </main>
      </div>
    </div>
  );
}

function NavLink({ href, children, icon }: any) {
  return (
    <a href={href} className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-900/50 rounded-lg transition-colors">
      {icon}
      {children}
    </a>
  );
}

