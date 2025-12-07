'use client';
import { useState, useEffect } from "react";
import { X, Key, Copy, Check, AlertTriangle, Loader2 } from "lucide-react";
import type { UserSession } from "@/lib/authUser";

interface Project {
  id: string;
  name: string;
}

interface ApiKeyItem {
  id: string;
  label: string;
  publicId: string;
  createdAt: string;
  revokedAt?: string;
}

type Props = {
  project: Project;
  session: UserSession;
  onClose: () => void;
};

export function ProjectApiKeysDrawer({ project, session, onClose }: Props) {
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
        const res = await fetch(`/api/projects/${project.id}/api-keys`, {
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
  }, [project.id, session.username, isFree]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!label || label.trim().length < 3) {
      setError("Etiket en az 3 karakter olmalı.");
      return;
    }
    setCreating(true);
    setError(null);
    setNewSecret(null);

    try {
      const res = await fetch(`/api/projects/${project.id}/api-keys`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-olac-user': session.username
        },
        body: JSON.stringify({ label: label.trim() })
      });

      const body = await res.json();
      if (!res.ok) throw new Error(body.error || "Oluşturulamadı");

      setNewSecret(body.secret);
      setKeys(prev => [...prev, body.key]);
      setLabel("");
    } catch (e: any) {
      setError(e.message);
    } finally {
      setCreating(false);
    }
  };

  const handleRevoke = async (id: string) => {
    if (!confirm("Bu anahtarı iptal etmek istediğinize emin misiniz?")) return;

    try {
      const res = await fetch(`/api/projects/${project.id}/api-keys/${id}`, {
        method: 'DELETE',
        headers: { 'x-olac-user': session.username }
      });
      if (!res.ok) throw new Error("İptal edilemedi");

      setKeys(prev => prev.map(k => k.id === id ? { ...k, revokedAt: new Date().toISOString() } : k));
    } catch (e: any) {
      alert(e.message);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm transition-opacity" onClick={onClose} />

      {/* Drawer */}
      <div className="relative w-full max-w-xl h-full bg-white dark:bg-slate-900 shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-white dark:bg-slate-900 z-10">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Key size={18} className="text-indigo-600 dark:text-indigo-400" />
              API Anahtarları
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Proje: <span className="font-medium text-slate-900 dark:text-white">{project.name}</span>
            </p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 bg-slate-50 dark:bg-slate-950/50">
          {isFree ? (
            <div className="bg-white dark:bg-slate-900 border border-indigo-100 dark:border-indigo-900/30 rounded-2xl p-8 text-center">
              <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Key className="text-indigo-600 dark:text-indigo-400" size={24} />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Enterprise Özelliği</h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm mb-6 max-w-xs mx-auto">
                Proje bazlı API anahtarı yönetimi ve REST API erişimi sadece Enterprise planda aktiftir.
              </p>
              <button className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-medium transition-colors">
                Planı Yükselt
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {error && (
                <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 rounded-xl text-red-600 dark:text-red-200 text-sm flex gap-2 items-center">
                  <AlertTriangle size={16} /> {error}
                </div>
              )}

              {/* Create Form */}
              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Yeni Anahtar Oluştur</h3>
                <form onSubmit={handleCreate} className="flex gap-3">
                  <div className="flex-1">
                    <input
                      type="text"
                      value={label}
                      onChange={e => setLabel(e.target.value)}
                      placeholder="Anahtar adı (örn: Mobile App)"
                      className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={creating}
                    className="px-4 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl text-sm font-medium hover:opacity-90 disabled:opacity-50 transition-opacity whitespace-nowrap"
                  >
                    {creating ? <Loader2 className="animate-spin" size={18} /> : "Oluştur"}
                  </button>
                </form>
              </div>

              {/* New Secret Display */}
              {newSecret && (
                <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800 p-5 rounded-2xl animate-in zoom-in-95">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-sm font-bold text-amber-800 dark:text-amber-200">Gizli Anahtar (Secret)</h3>
                    <span className="text-[10px] uppercase tracking-wider font-bold text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-900/40 px-2 py-0.5 rounded-full">Sadece Bir Kez</span>
                  </div>
                  <p className="text-xs text-amber-700 dark:text-amber-300 mb-3">
                    Bu anahtarı şimdi kopyalayın. Güvenlik nedeniyle tekrar gösterilmeyecektir.
                  </p>
                  <div className="flex gap-2">
                    <code className="flex-1 bg-white dark:bg-slate-950 border border-amber-200 dark:border-amber-800 rounded-lg px-3 py-2 text-sm font-mono text-slate-600 dark:text-slate-300 break-all">
                      {newSecret}
                    </code>
                    <button
                      onClick={() => copyToClipboard(newSecret)}
                      className="p-2 bg-white dark:bg-slate-950 border border-amber-200 dark:border-amber-800 rounded-lg text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/20"
                    >
                      {copied ? <Check size={18} /> : <Copy size={18} />}
                    </button>
                  </div>
                </div>
              )}

              {/* Keys List */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white px-1">Aktif Anahtarlar</h3>
                {loading ? (
                  <div className="text-center py-8 text-slate-500 text-sm">Yükleniyor...</div>
                ) : keys.length === 0 ? (
                  <div className="text-center py-8 bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 text-slate-500 text-sm">
                    Bu proje için henüz API anahtarı yok.
                  </div>
                ) : (
                  keys.map(k => (
                    <div key={k.id} className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between group hover:border-indigo-200 dark:hover:border-indigo-800/50 transition-colors">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-slate-900 dark:text-white text-sm">{k.label}</span>
                          {k.revokedAt ? (
                            <span className="text-[10px] bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-300 px-1.5 py-0.5 rounded">İptal</span>
                          ) : (
                            <span className="text-[10px] bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-300 px-1.5 py-0.5 rounded">Aktif</span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500 font-mono">{k.publicId}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs text-slate-400 mb-1">{new Date(k.createdAt).toLocaleDateString()}</div>
                        {!k.revokedAt && (
                          <button 
                            onClick={() => handleRevoke(k.id)}
                            className="text-xs text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 px-2 py-1 rounded transition-colors opacity-0 group-hover:opacity-100"
                          >
                            İptal Et
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

