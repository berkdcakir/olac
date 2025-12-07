"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useWalletKit } from "@mysten/wallet-kit";
import { Plus, Loader2, X } from "lucide-react";

type Plan = "FREE" | "PRO" | "ENTERPRISE";

type CreateProjectDialogProps = {
  plan: Plan;
  onSuccess?: () => void;
  onProjectCreated?: (details: { projectId: string; apiKey: string; plan: Plan; packages?: string[]; name: string; description?: string }) => void;
};


const API_BASE = process.env.NEXT_PUBLIC_OLAC_BACKEND_URL ?? (typeof window !== "undefined" ? window.location.origin : "http://localhost:3000");

export function CreateProjectDialog({ plan, onSuccess, onProjectCreated }: CreateProjectDialogProps) {
  const walletKit = useWalletKit();
  const account = walletKit.currentAccount;
  const [open, setOpen] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedPackages, setSelectedPackages] = useState<string[]>(["node-sdk"]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isEnterprise = plan === "ENTERPRISE";
  const isPro = plan === "PRO";
  const isFree = plan === "FREE";

  const handlePackageToggle = (pkg: string) => {
    setSelectedPackages((prev) =>
      prev.includes(pkg) ? prev.filter((p) => p !== pkg) : [...prev, pkg]
    );
  };

  const handleSubmit = async () => {
    if (!projectName || !account) return;

    setIsSubmitting(true);

    try {
      const payload = {
        name: projectName,
        description,
        plan: plan.toLowerCase(),
        ownerAddress: account.address,
        packages: isEnterprise ? selectedPackages : ["node-sdk"],
      };

      const res = await fetch(`${API_BASE}/api/mvp/projects`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error("Proje oluşturulamadı");
      }

      const data = await res.json();

      // Proje oluşturuldu, dialog'u kapat
      setOpen(false);
      setProjectName("");
      setDescription("");
      
      // Proje detaylarını callback ile gönder
      if (onProjectCreated) {
        onProjectCreated({
          projectId: data.projectId,
          apiKey: data.apiKey,
          plan,
          packages: data.packages ?? payload.packages,
          name: projectName,
          description,
        });
      }
      
      if (onSuccess) {
        onSuccess();
      }
    } catch (e) {
      console.error("Create project error:", e);
      alert("Proje oluşturulurken bir hata oluştu. Lütfen tekrar deneyin.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderPlanHint = () => {
    if (isFree) {
      return (
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Free plan: 1 proje, sınırlı cüzdan sayısı ve temel rate limit. Beta aşamasındaki
          projeler ve POC'lar için idealdir.
        </p>
      );
    }

    if (isPro) {
      return (
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Pro plan: Daha yüksek rate limit, birden fazla proje ve gelişmiş kullanım loglama.
        </p>
      );
    }

    return (
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
        Enterprise plan: Sözleşme bazlı SLA, özel rate limit, özel entegrasyonlar ve
        ileri seviye paketler.
      </p>
    );
  };

  const renderEnterprisePackages = () => {
    if (!isEnterprise) return null;

    const options = [
      { id: "node-sdk", label: "Node.js SDK", desc: "olacClient ile Node tabanlı backend entegrasyonu." },
      { id: "smart-accounts", label: "Smart Account Helper", desc: "Akıllı hesap tabanlı kurtarma akışlarını hızla entegre et." },
      { id: "recovery-webhooks", label: "Recovery Webhooks", desc: "On-chain kurtarma olayları için webhooks ve audit log entegrasyonu." },
      { id: "analytics-stream", label: "Analytics Stream", desc: "Kullanım log'larını gerçek zamanlı analitik için stream et." },
    ];

    return (
      <div className="space-y-3 mt-4">
        <Label className="text-xs uppercase tracking-wide text-slate-600 dark:text-slate-400">
          Enterprise Paketleri
        </Label>
        {options.map((opt) => (
          <label key={opt.id} className="flex items-start gap-2 text-sm cursor-pointer">
            <Checkbox
              checked={selectedPackages.includes(opt.id)}
              onChange={() => handlePackageToggle(opt.id)}
            />
            <span>
              <span className="font-medium text-slate-900 dark:text-white">{opt.label}</span>
              <span className="block text-xs text-slate-500 dark:text-slate-400">
                {opt.desc}
              </span>
            </span>
          </label>
        ))}
      </div>
    );
  };


  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="px-4 py-2 rounded-xl text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-colors shadow-sm"
        disabled={!account}
      >
        <Plus size={16} />
        Yeni Proje Oluştur
      </button>

      {open && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-200 dark:border-slate-800">
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Yeni Proje Oluştur</h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                    Plan: {plan} – Bu proje için kurtarma ve cüzdan yönetimi ayarlarını yapılandırın.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setOpen(false);
                    setProjectName("");
                    setDescription("");
                  }}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="project-name" className="text-slate-700 dark:text-slate-300">
                    Proje Adı
                  </Label>
                  <Input
                    id="project-name"
                    placeholder="Örnek: Campus Wallet Recovery"
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    className="bg-white dark:bg-slate-800"
                  />
                  {renderPlanHint()}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="project-desc" className="text-slate-700 dark:text-slate-300">
                    Proje Açıklaması
                  </Label>
                  <Textarea
                    id="project-desc"
                    placeholder="Projenizin ne yaptığını ve hangi kullanıcı segmenti için olduğunu kısaca anlatın."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={3}
                    className="bg-white dark:bg-slate-800"
                  />
                </div>

                {!isFree && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label className="text-xs text-slate-600 dark:text-slate-400">
                        Maksimum cüzdan sayısı
                      </Label>
                      <Input
                        type="number"
                        placeholder={isPro ? "Örn: 10.000" : "Örn: 100.000+"}
                        className="bg-white dark:bg-slate-800"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs text-slate-600 dark:text-slate-400">
                        Rate limit hedefi
                      </Label>
                      <Input
                        type="text"
                        placeholder={isPro ? "Örn: 100 RPS" : "Örn: 500 RPS ve üzeri"}
                        className="bg-white dark:bg-slate-800"
                      />
                    </div>
                  </div>
                )}

                {renderEnterprisePackages()}
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-200 dark:border-slate-800">
                <Button
                  variant="outline"
                  onClick={() => {
                    setOpen(false);
                    setProjectName("");
                    setDescription("");
                  }}
                >
                  İptal
                </Button>
                <Button
                  disabled={isSubmitting || !projectName || !account}
                  onClick={handleSubmit}
                  className="bg-indigo-600 hover:bg-indigo-700"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="animate-spin mr-2" size={16} />
                      Oluşturuluyor...
                    </>
                  ) : (
                    "Proje Oluştur"
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
