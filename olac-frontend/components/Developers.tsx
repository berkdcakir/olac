import { Terminal, BookOpen } from 'lucide-react';

const Developers = () => {
  const modules = [
    "olac_registry",
    "olac_roles",
    "olac_permissions",
    "olac_guardians",
    "olac_timelock",
    "olac_bindings"
  ];

  return (
    <section id="developers" className="py-24 bg-slate-900 text-white overflow-hidden relative">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(#4b5563 1px, transparent 1px)', backgroundSize: '32px 32px' }}></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="lg:flex lg:items-center lg:gap-16">
          <div className="lg:w-1/2 mb-12 lg:mb-0">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Geliştiriciler İçin OLAC
            </h2>
            <p className="text-lg text-slate-300 mb-8 leading-relaxed">
              OLAC, Sui üzerinde inşa eden geliştiriciler için açık kaynaklı bir altyapı kütüphanesi gibi düşünülebilir.
              <br /><br />
              Paket içerisinde hesap ve kayıt yönetimi, rol tanımlama, ince taneli izinler ve kurtarma akışları hazır modüller olarak sunulur.
            </p>
            
            <div className="flex flex-wrap gap-4">
              <button className="inline-flex items-center px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-500 font-medium transition-colors">
                <BookOpen className="mr-2 h-5 w-5" />
                Dokümantasyon
              </button>
              <button className="inline-flex items-center px-6 py-3 rounded-lg bg-slate-800 hover:bg-slate-700 font-medium border border-slate-700 transition-colors">
                <Terminal className="mr-2 h-5 w-5" />
                GitHub Repo
              </button>
            </div>
          </div>

          <div className="lg:w-1/2">
            <div className="bg-slate-950 rounded-xl border border-slate-800 p-6 md:p-8 font-mono text-sm shadow-2xl">
              <div className="flex items-center gap-2 text-slate-500 mb-6 pb-4 border-b border-slate-800">
                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
                <span className="ml-auto text-xs">Move.toml</span>
              </div>
              
              <div className="space-y-2">
                <div className="text-slate-300">[package]</div>
                <div className="text-slate-300">name = <span className="text-green-400">"OLAC"</span></div>
                <div className="text-slate-300">edition = <span className="text-green-400">"2024"</span></div>
                <br />
                <div className="text-slate-300">[dependencies]</div>
                <div className="text-slate-300">Sui = <span className="text-green-400">"{`{`} id = ..., version = ... {`}`}"</span></div>
                <br />
                <div className="text-slate-300"># Core Modules available:</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                  {modules.map((mod, idx) => (
                    <div key={idx} className="flex items-center text-blue-400">
                      <span className="text-slate-600 mr-2">→</span> {mod}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Developers;

