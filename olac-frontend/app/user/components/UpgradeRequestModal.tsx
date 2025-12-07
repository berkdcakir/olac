import React, { useState } from "react";
import { Loader2, CheckCircle2, X } from "lucide-react";
import { Plan } from "@/lib/types/plan";

// Backend URL - Prod'da env'den gelmeli
const API_BASE_URL = "http://localhost:4000";

interface UpgradeRequestModalProps {
  open: boolean;
  onClose: () => void;
  username: string;
  targetPlan?: Plan;
}

const UpgradeRequestModal: React.FC<UpgradeRequestModalProps> = ({
  open,
  onClose,
  username,
  targetPlan = "ENTERPRISE"
}) => {
  const [companyName, setCompanyName] = useState("");
  const [useCase, setUseCase] = useState("");
  const [expectedVolume, setExpectedVolume] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const title = targetPlan === "ENTERPRISE" ? "Enterprise Plan Talebi" : "Pro Plan Yükseltme";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setError(null);

    try {
      const res = await fetch(`${API_BASE_URL}/api/requests`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          companyName,
          useCase,
          expectedVolume,
          contactEmail,
        }),
      });

      if (!res.ok) {
        throw new Error("Talep gönderilirken bir hata oluştu.");
      }

      setSuccess(true);
    } catch (err: any) {
      setError(err.message || "Bilinmeyen bir hata oluştu.");
    } finally {
      setSending(false);
    }
  };

  const handleClose = () => {
    setCompanyName("");
    setUseCase("");
    setExpectedVolume("");
    setContactEmail("");
    setSuccess(false);
    setError(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            {title}
          </h2>
          <button
            onClick={handleClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {success ? (
          <div className="space-y-4 text-center py-6">
            <div className="mx-auto w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 size={24} />
            </div>
            <div className="space-y-2">
                <h3 className="text-slate-900 dark:text-white font-medium">Talebiniz Alındı!</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                Ekibimiz, <span className="font-mono text-slate-700 dark:text-slate-300">{contactEmail}</span> adresi üzerinden
                en kısa sürede sizinle iletişime geçecek.
                </p>
            </div>
            <button
              onClick={handleClose}
              className="mt-4 w-full rounded-xl bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-200 text-white dark:text-slate-900 text-sm font-medium py-2.5 transition-colors"
            >
              Tamam
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Şirket / Proje Adı
              </label>
              <input
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder:text-slate-400"
                placeholder="Örn: Işık Blockchain"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Kullanım Senaryosu
              </label>
              <textarea
                required
                value={useCase}
                onChange={(e) => setUseCase(e.target.value)}
                className="w-full rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder:text-slate-400 min-h-[80px] resize-none"
                placeholder="Projenizi ve OLAC kullanım amacınızı kısaca anlatın."
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Tahmini Trafik
              </label>
              <input
                required
                value={expectedVolume}
                onChange={(e) => setExpectedVolume(e.target.value)}
                className="w-full rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder:text-slate-400"
                placeholder="Örn: 100k istek/gün"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">İletişim E-posta</label>
              <input
                required
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className="w-full rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder:text-slate-400"
                placeholder="ornek@firma.com"
              />
            </div>

            {error && (
              <div className="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 p-2 rounded-lg">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={sending}
              className="mt-2 w-full rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium py-2.5 transition-colors flex items-center justify-center gap-2"
            >
              {sending ? <Loader2 className="animate-spin" size={16} /> : "Talep Gönder"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default UpgradeRequestModal;
