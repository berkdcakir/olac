'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { Menu, X } from 'lucide-react';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);

  const navLinks = [
    { name: 'Dokümantasyon', href: '/docs' },
    { name: 'Özellikler', href: '/#features' },
    { name: 'Nasıl Çalışır', href: '/#how-it-works' },
    { name: 'Kullanım Senaryoları', href: '/#use-cases' },
    { name: 'Geliştiriciler', href: '/#developers' },
    { name: 'SSS', href: '/#faq' },
  ];

  return (
    <nav className="fixed w-full z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 dark:bg-slate-900/80 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center">
            <Link href="/" className="flex items-center gap-2">
              {/* Logo görseli varsa onu kullanır, yoksa metin */}
              <div className="relative h-8 w-8 md:h-10 md:w-10">
                 {/* Kullanıcı logo dosyasını public/logo.png olarak koyarsa burası çalışır */}
                 <Image 
                    src="/logo.png" 
                    alt="OLAC Logo" 
                    fill
                    className="object-contain"
                    onError={(e) => {
                        // Fallback to text logic if needed, usually handled by conditionally rendering
                        e.currentTarget.style.display = 'none';
                    }}
                 />
                 {/* Fallback Text Logo in case image fails load or isn't there yet visually distinct */}
                 <span className="absolute inset-0 flex items-center justify-center font-bold text-xl text-slate-900 dark:text-white opacity-0">O</span>
              </div>
              <span className="font-bold text-2xl tracking-tighter text-slate-900 dark:text-white">OLAC</span>
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="text-sm font-medium text-slate-600 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400 transition-colors"
              >
                {link.name}
              </Link>
            ))}
            <Link
              href="/login"
              className="inline-flex items-center justify-center px-5 py-2 border border-transparent text-sm font-medium rounded-full text-white bg-slate-900 hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 transition-all shadow-sm hover:shadow-md"
            >
              Giriş Yap
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white focus:outline-none"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-white border-b border-gray-100 dark:bg-slate-900 dark:border-slate-800">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:text-blue-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:text-blue-400 dark:hover:bg-slate-800"
              >
                {link.name}
              </Link>
            ))}
            <div className="pt-4 pb-2">
              <Link
                href="/login"
                onClick={() => setIsOpen(false)}
                className="block w-full text-center px-5 py-3 rounded-md font-medium text-white bg-slate-900 hover:bg-slate-800 dark:bg-white dark:text-slate-900"
              >
                Giriş Yap
              </Link>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
