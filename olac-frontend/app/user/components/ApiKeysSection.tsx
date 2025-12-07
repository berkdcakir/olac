'use client';
import { useState, useEffect } from "react";
import type { UserSession } from "@/lib/authUser";
import { Loader2, Trash2, Key, AlertTriangle, Copy, Check } from "lucide-react";

type Props = {
  session: UserSession;
  onChangeTab?: (tab: any) => void;
};

interface ApiKeyItem {
  id: string;
  label: string;
  publicId: string;
  createdAt: string;
  lastUsedAt?: string;
  revokedAt?: string;
}

export function ApiKeysSection({ session, onChangeTab }: Props) {
  const [keys, setKeys] = useState<ApiKeyItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [label, setLabel] = useState("");
  const [newSecret, setNewSecret] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const isFree = session.plan === "FREE";

  useEffect(() => {
    if (isFree) return;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/api-keys", { 
            headers: { 'x-olac-user': session.username }
        });
        
        if (res.status === 403) return;

        const json = await res.json();
        setKeys(json.keys || []);
      } catch (e) {
        console.error(e);
        setError("API anahtarları yüklenirken hata oluştu.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [session.username, isFree]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!label || label.trim().length < 3) {
      setError("Etiket en az 3 karakter olmalı.");
      return;
    }
    setError(null);
    setCreating(true);
    setNewSecret(null);

    try {
      const res = await fetch("/api/api-keys", {
        method: "POST",
        headers: { 
            "Content-Type": "application/json",
            'x-olac-user': session.username
        },
        body: JSON.stringify({ label: label.trim() }),
      });

      const body = await res.json();

      if (!res.ok) {
        setError(body.error || "API anahtarı oluşturulamadı.");
        return;
      }

      setNewSecret(body.secret as string);
      setKeys((prev) => [...prev, body.key]);
      setLabel("");
    } catch (e) {
      console.error(e);
      setError("Beklenmeyen bir hata oluştu.");
    } finally {
      setCreating(false);
    }
  }

  async function handleRevoke(id: string) {
    if (!confirm("Bu API anahtarını iptal etmek istediğinizden emin misiniz?")) {
      return;
    }

    try {
      const res = await fetch(`/api/api-keys/${id}`, {
        method: "DELETE",
        headers: { 'x-olac-user': session.username }
      });
      
      if (!res.ok) {
        const body = await res.json();
        alert(body.error || "API anahtarı iptal edilemedi.");
        return;
      }
      
      setKeys((prev) => prev.map(k => k.id === id ? { ...k, revokedAt: new Date().toISOString() } : k));
    } catch (e) {
      console.error(e);
      alert("Beklenmeyen bir hata oluştu.");
    }
  }

  const copyToClipboard = (text: string) => {
      navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
  };

  if (isFree) {
    return (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center">
            <div className="w-16 h-16 bg-indigo-50 dark:bg-indigo-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Key className="text-indigo-600 dark:text-indigo-400" size={32} />
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">API Erişimi</h2>
            <div className="max-w-md mx-auto">
                <p className="text-slate-500 dark:text-slate-400 mb-6">
                    API anahtarı oluşturmak ve OLAC'i backend sistemlerinize entegre etmek için 
                    planınızı <span className="text-indigo-600 dark:text-indigo-400 font-medium">Enterprise</span> seviyesine yükseltmeniz gerekir.
                </p>
                
                <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4 text-left text-sm text-slate-600 dark:text-slate-400 mb-6">
                    <p className="font-semibold mb-2 text-slate-900 dark:text-white">Enterprise Avantajları:</p>
                    <ul className="list-disc list-inside space-y-1">
                        <li>OLAC kontratlarına REST API erişimi</li>
                        <li>Proje bazlı gizli anahtar yönetimi</li>
                        <li>Rate-limit ve gelişmiş loglama</li>
                    </ul>
                </div>

                {onChangeTab && (
                    <button 
                        onClick={() => onChangeTab("plan")} 
                        className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm"
                    >
                        Planları İncele
                    </button>
                )}
            </div>
        </div>
    );
  }

  return (
    <div className="space-y-6">
        <div className="flex items-center justify-between">
            <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">API Anahtarları</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                    OLAC kontratlarınızı backend’lerinize güvenle bağlamak için API anahtarlarınızı yönetin.
                </p>
            </div>
            <span className="px-3 py-1 text-xs font-medium rounded-full bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300 border border-green-200 dark:border-green-800">
                Enterprise Aktif
            </span>
        </div>

        {error && (
            <div className="text-sm text-red-600 bg-red-50 border border-red-100 dark:bg-red-900/20 dark:border-red-800 dark:text-red-200 rounded-xl px-4 py-3 flex items-center gap-2">
                <AlertTriangle size={16} />
                {error}
            </div>
        )}

        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-6">
            <form onSubmit={handleCreate} className="flex flex-col md:flex-row md:items-end gap-4">
                <div className="flex-1">
                    <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                        Anahtar Etiketi
                    </label>
                    <input
                        type="text"
                        value={label}
                        onChange={(e) => setLabel(e.target.value)}
                        placeholder="Örn: production-backend"
                        className="w-full border border-slate-200 dark:border-slate-700 bg-transparent rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white placeholder-slate-400"
                    />
                </div>
                <button
                    type="submit"
                    disabled={creating}
                    className="px-6 py-2.5 text-sm font-medium rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 transition-colors shadow-sm whitespace-nowrap"
                >
                    {creating ? "Oluşturuluyor..." : "Yeni Anahtar Oluştur"}
                </button>
            </form>
            <p className="mt-3 text-xs text-slate-400 dark:text-slate-500">
                Bu isim sadece panelde görünür, güvenlik açısından önemli değildir.
            </p>
        </div>

        {newSecret && (
            <div className="bg-amber-50 border border-amber-100 dark:bg-amber-900/20 dark:border-amber-800 rounded-2xl p-6 space-y-3 animate-in fade-in slide-in-from-top-4">
                <div className="flex items-start gap-3">
                    <div className="p-2 bg-amber-100 dark:bg-amber-900/40 rounded-lg text-amber-600 dark:text-amber-400">
                        <Key size={20} />
                    </div>
                    <div className="flex-1">
                        <h3 className="text-sm font-bold text-amber-900 dark:text-amber-100">Yeni API Anahtarın</h3>
                        <p className="text-xs text-amber-700 dark:text-amber-300 mt-1">
                            Bu anahtarı bir daha gösteremeyeceğiz. Lütfen güvenli bir yerde saklayın.
                        </p>
                        
                        <div className="mt-3 flex items-center gap-2">
                            <code className="flex-1 font-mono text-sm bg-white dark:bg-slate-950 px-4 py-3 rounded-xl border border-amber-200 dark:border-amber-800 text-slate-700 dark:text-slate-300 break-all">
                                {newSecret}
                            </code>
                            <button 
                                onClick={() => copyToClipboard(newSecret)}
                                className="p-3 bg-white dark:bg-slate-950 border border-amber-200 dark:border-amber-800 rounded-xl hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-colors text-amber-600 dark:text-amber-400"
                                title="Kopyala"
                            >
                                {copied ? <Check size={18} /> : <Copy size={18} />}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        )}

        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
            {loading ? (
                <div className="p-8 text-center text-slate-500">Yükleniyor...</div>
            ) : keys.length === 0 ? (
                <div className="p-12 text-center text-slate-500">
                    <Key className="mx-auto mb-3 text-slate-300 dark:text-slate-600" size={48} />
                    <p>Henüz bir API anahtarınız yok.</p>
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-xs text-slate-400 text-left border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
                                <th className="py-3 px-6 font-medium">Etiket</th>
                                <th className="py-3 px-6 font-medium">Public ID</th>
                                <th className="py-3 px-6 font-medium">Oluşturulma</th>
                                <th className="py-3 px-6 font-medium">Durum</th>
                                <th className="py-3 px-6 font-medium text-right">İşlemler</th>
                            </tr>
                        </thead>
                        <tbody>
                            {keys.map((k) => (
                                <tr key={k.id} className="border-b border-slate-50 dark:border-slate-800 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                                    <td className="py-3 px-6">
                                        <div className="font-medium text-slate-800 dark:text-slate-200">{k.label}</div>
                                    </td>
                                    <td className="py-3 px-6">
                                        <span className="font-mono text-xs text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">
                                            {k.publicId}
                                        </span>
                                    </td>
                                    <td className="py-3 px-6 text-xs text-slate-500">
                                        {new Date(k.createdAt).toLocaleDateString("tr-TR")}
                                    </td>
                                    <td className="py-3 px-6">
                                        {k.revokedAt ? (
                                            <span className="inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-full bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300">
                                                İptal Edildi
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-full bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300">
                                                Aktif
                                            </span>
                                        )}
                                    </td>
                                    <td className="py-3 px-6 text-right">
                                        {!k.revokedAt && (
                                            <button
                                                onClick={() => handleRevoke(k.id)}
                                                className="text-xs font-medium text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 px-3 py-1.5 rounded-lg transition-colors"
                                            >
                                                İptal Et
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    </div>
  );
}
