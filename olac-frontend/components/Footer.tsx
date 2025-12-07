import Link from 'next/link';
import { Github, Twitter, Disc } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <span className="font-bold text-2xl tracking-tighter text-slate-900 dark:text-white">OLAC</span>
            </Link>
            <p className="text-slate-600 dark:text-slate-400 max-w-sm">
              Sui blok zinciri üzerinde güvenli, modüler ve ölçeklenebilir erişim kontrol katmanı.
            </p>
            <div className="flex space-x-4 mt-6">
              <a href="#" className="text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors">
                <Github size={20} />
              </a>
              <a href="#" className="text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors">
                <Twitter size={20} />
              </a>
              <a href="#" className="text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors">
                <Disc size={20} />
              </a>
            </div>
          </div>
          
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Platform</h3>
            <ul className="space-y-2">
              <li><Link href="/#features" className="text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400">Özellikler</Link></li>
              <li><Link href="/#how-it-works" className="text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400">Nasıl Çalışır</Link></li>
              <li><Link href="/#use-cases" className="text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400">Kullanım Senaryoları</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Kaynaklar</h3>
            <ul className="space-y-2">
              <li><Link href="/#developers" className="text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400">Geliştiriciler</Link></li>
              <li><Link href="/docs" className="text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400">Dokümantasyon</Link></li>
              <li><Link href="#" className="text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400">GitHub</Link></li>
            </ul>
          </div>
        </div>
        
        <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800 flex flex-col md:flex-row justify-between items-center">
          <p className="text-slate-500 text-sm">
            &copy; {new Date().getFullYear()} OLAC Protocol. Tüm hakları saklıdır.
          </p>
          <div className="flex space-x-6 mt-4 md:mt-0 text-sm text-slate-500">
            <Link href="#" className="hover:text-slate-700 dark:hover:text-slate-300">Gizlilik Politikası</Link>
            <Link href="#" className="hover:text-slate-700 dark:hover:text-slate-300">Kullanım Şartları</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
