'use client';

import React, { useEffect, useState } from "react";
import { Loader2, Check, X, Shield, Building2, User, Mail, Activity, FileText } from "lucide-react";
import type { Plan } from "@/lib/types/plan";

// Backend URL
const API_BASE_URL = "http://localhost:4000";

interface EnterpriseRequest {
  id: string;
  username: string;
  companyName: string;
  useCase: string;
  expectedVolume: string;
  contactEmail: string;
  createdAt: string;
  status: "pending" | "approved" | "rejected";
  targetPlan?: "PRO" | "ENTERPRISE";
}

export default function EnterpriseRequestsPage() {
  const [requests, setRequests] = useState<EnterpriseRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const fetchRequests = async () => {
    setLoading(true);
    try {
        const res = await fetch(`${API_BASE_URL}/api/admin/requests`);
        if (!res.ok) throw new Error("Failed to fetch");
        const data: EnterpriseRequest[] = await res.json();
        setRequests(data);
    } catch (e) {
        console.error(e);
    } finally {
        setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const updatePlan = async (username: string, plan: Plan) => {
    try {
        const res = await fetch(`${API_BASE_URL}/api/admin/users/${username}/plan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
        });
        
        if (!res.ok) {
            alert("Plan güncellenirken hata oluştu.");
            return false;
        }
        return true;
    } catch (e) {
        console.error(e);
        return false;
    }
  };

    const setStatus = async (requestId: string, username: string, status: "approved" | "rejected", targetPlan?: Plan) => {
    setProcessingId(requestId);
    try {
        // 1. Talebin durumunu güncelle
        const statusRes = await fetch(
            `${API_BASE_URL}/api/admin/requests/${requestId}/status`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status }),
            }
        );
        
        if (!statusRes.ok) {
            alert("Durum güncellenirken hata oluştu.");
            return;
        }

        // 2. Eğer onaylandıysa kullanıcının planını güncelle
        if (status === "approved") {
            const planToSet = targetPlan || "ENTERPRISE";
            const planUpdated = await updatePlan(username, planToSet);
            if (!planUpdated) {
                alert("Talep onaylandı ancak plan güncellenemedi.");
            }
        }

        await fetchRequests();
    } catch (e) {
        console.error(e);
        alert("İşlem sırasında bir hata oluştu.");
    } finally {
        setProcessingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white font-sans p-6 md:p-12">
      <div className="max-w-5xl mx-auto space-y-8">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Shield className="text-indigo-600 dark:text-indigo-400" />
                Enterprise Talepleri
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Kullanıcıların Free → Enterprise geçiş isteklerini yönetin.
            </p>
          </div>
          <button 
            onClick={fetchRequests} 
            disabled={loading}
            className="text-xs font-medium px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            Yenile
          </button>
        </header>

        {loading && requests.length === 0 ? (
          <div className="text-center py-12">
            <Loader2 className="mx-auto animate-spin text-slate-400" size={24} />
            <p className="mt-2 text-sm text-slate-500">Yükleniyor...</p>
          </div>
        ) : requests.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center">
            <div className="mx-auto w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4">
                <FileText className="text-slate-400" size={24} />
            </div>
            <h3 className="text-lg font-medium text-slate-900 dark:text-white">Henüz talep yok</h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                Kullanıcılar talep oluşturduğunda burada listelenecek.
            </p>
          </div>
        ) : (
          <div className="grid gap-4">
            {requests.map((r) => (
              <div
                key={r.id}
                className="group bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden"
              >
                {/* Status Bar */}
                <div className={`absolute left-0 top-0 bottom-0 w-1 ${
                    r.status === "pending" ? "bg-amber-400" :
                    r.status === "approved" ? "bg-emerald-500" :
                    "bg-red-500"
                }`} />

                <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 pl-2">
                  <div className="space-y-4 flex-1">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                                <Building2 size={18} className="text-slate-400" />
                                {r.companyName}
                            </h3>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 uppercase tracking-wide">
                                {r.targetPlan || "ENTERPRISE"}
                            </span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide border ${
                                r.status === "pending" ? "bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-800" :
                                r.status === "approved" ? "bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800" :
                                "bg-red-50 text-red-600 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800"
                            }`}>
                                {r.status === "pending" ? "Bekliyor" : r.status === "approved" ? "Onaylandı" : "Reddedildi"}
                            </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                            <span className="flex items-center gap-1.5">
                                <User size={14} /> {r.username}
                            </span>
                            <span className="flex items-center gap-1.5">
                                <Mail size={14} /> {r.contactEmail}
                            </span>
                            <span className="flex items-center gap-1.5" title="Beklenen Trafik">
                                <Activity size={14} /> {r.expectedVolume}
                            </span>
                            <span>
                                {new Date(r.createdAt).toLocaleString("tr-TR")}
                            </span>
                        </div>
                    </div>

                    <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4 text-sm text-slate-700 dark:text-slate-300">
                        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1">Kullanım Senaryosu</span>
                        {r.useCase}
                    </div>
                  </div>

                  {r.status === "pending" && (
                    <div className="flex md:flex-col gap-2 min-w-[140px]">
                        <button
                            onClick={() => setStatus(r.id, r.username, "approved", r.targetPlan)}
                            disabled={!!processingId}
                            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-medium transition-colors disabled:opacity-50"
                        >
                            {processingId === r.id ? <Loader2 className="animate-spin" size={14} /> : <Check size={14} />}
                            Onayla
                        </button>
                        <button
                            onClick={() => setStatus(r.id, r.username, "rejected")}
                            disabled={!!processingId}
                            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-700 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 hover:border-red-200 dark:hover:border-red-800 rounded-xl text-xs font-medium transition-all disabled:opacity-50"
                        >
                            <X size={14} />
                            Reddet
                        </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
