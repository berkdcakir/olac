'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ReactNode } from 'react';
import { LayoutDashboard, Users, Shield, FileText, Settings, LogOut } from 'lucide-react';

const navItemClass = "flex items-center gap-2 px-4 py-2 rounded-lg text-sm hover:bg-slate-100 dark:hover:bg-slate-800 transition text-slate-600 dark:text-slate-400";
const navItemActive = "bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white font-medium";

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  const links = [
    { href: '/admin/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
    { href: '/admin/registry', label: 'Registry', icon: <Users size={18} /> },
    { href: '/admin/roles-permissions', label: 'Roles & Permissions', icon: <Shield size={18} /> },
    { href: '/admin/logs', label: 'Logs', icon: <FileText size={18} /> },
    { href: '/admin/settings', label: 'Ayarlar', icon: <Settings size={18} /> },
  ];

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950">
      {/* Sidebar */}
      <aside className="w-64 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col fixed h-full">
        <div className="px-6 py-4 font-semibold text-lg tracking-tight text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800">
          OLAC Admin
        </div>
        <nav className="flex-1 px-2 py-4 space-y-1">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`${navItemClass} ${pathname === link.href ? navItemActive : ''}`}
            >
              {link.icon}
              <span>{link.label}</span>
            </Link>
          ))}
        </nav>
        
        <div className="p-4 border-t border-slate-200 dark:border-slate-800">
          <Link
            href="/"
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition font-medium"
          >
            <LogOut size={18} />
            <span>Çıkış Yap</span>
          </Link>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 flex flex-col ml-64">
        {/* Topbar */}
        <header className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between px-8 sticky top-0 z-10">
          <div className="text-sm text-slate-500">Genel Bakış</div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-600 dark:text-slate-400">Admin User</span>
            <div className="w-8 h-8 rounded-full bg-indigo-500 text-white flex items-center justify-center text-sm font-semibold">
              A
            </div>
          </div>
        </header>
        <div className="p-8">{children}</div>
      </main>
    </div>
  );
}

