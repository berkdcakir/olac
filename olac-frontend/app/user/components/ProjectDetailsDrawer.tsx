'use client';
import { useState } from "react";
import { X, Copy, Check, Key, Package, Code } from "lucide-react";
import type { UserSession } from "@/lib/authUser";

type Plan = "FREE" | "PRO" | "ENTERPRISE";

interface ProjectDetails {
  projectId: string;
  apiKey: string;
  plan: Plan;
  packages?: string[];
  name: string;
  description?: string;
}

type Props = {
  details: ProjectDetails;
  session: UserSession;
  onClose: () => void;
};

const API_BASE = process.env.NEXT_PUBLIC_OLAC_BACKEND_URL ?? (typeof window !== "undefined" ? window.location.origin : "http://localhost:3000");

export function ProjectDetailsDrawer({ details, session, onClose }: Props) {
  const { projectId, apiKey, plan, packages = [], name, description } = details;
  const [copied, setCopied] = useState<string | null>(null);

  const isEnterprise = plan === "ENTERPRISE";
  const isPro = plan === "PRO";
  const showApiKey = isEnterprise || isPro;

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const curlCmd = `curl -o olacClient.js "${API_BASE}/install/sdk-node"`;
  const envSnippet = `# .env
OLAC_API_KEY=${apiKey}
OLAC_PROJECT_ID=${projectId}
OLAC_BASE_URL=${API_BASE}/v1`;

  const nodeExample = `// index.js
import { OlacClient } from "./olacClient.js";

const client = new OlacClient({
  apiKey: process.env.OLAC_API_KEY,
  baseUrl: process.env.OLAC_BASE_URL || "${API_BASE}/v1",
});

async function main() {
  const wallet = await client.registerWallet({
    walletAddress: "<USER_WALLET_ADDRESS>",
    network: "sui:testnet",
    guardians: [
      { address: "0xG1...", weight: 1 },
      { address: "0xG2...", weight: 1 },
    ],
    threshold: 2,
  });

  console.log("Kayıtlı cüzdan:", wallet);
}

main().catch(console.error);`;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm transition-opacity" onClick={onClose} />

      {/* Drawer */}
      <div className="relative w-full max-w-2xl h-full bg-white dark:bg-slate-900 shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-white dark:bg-slate-900 z-10">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Package size={18} className="text-indigo-600 dark:text-indigo-400" />
              Proje Detayları
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {name}
            </p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 bg-slate-50 dark:bg-slate-950/50 space-y-6">
          {/* Proje Bilgileri */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <Key size={16} />
              Proje Bilgileri
            </h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-slate-500 dark:text-slate-400 mb-1 block">Proje ID</label>
                <div className="flex items-center gap-2">
                  <code className="flex-1 bg-slate-100 dark:bg-slate-800 px-3 py-2 rounded-lg text-sm font-mono text-slate-900 dark:text-slate-100">
                    {projectId}
                  </code>
                  <button
                    onClick={() => handleCopy(projectId, "projectId")}
                    className="p-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
                  >
                    {copied === "projectId" ? <Check size={16} /> : <Copy size={16} />}
                  </button>
                </div>
              </div>

              {showApiKey && (
                <div>
                  <label className="text-xs text-slate-500 dark:text-slate-400 mb-1 block">API Key</label>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 px-3 py-2 rounded-lg text-sm font-mono text-amber-900 dark:text-amber-100">
                      {apiKey}
                    </code>
                    <button
                      onClick={() => handleCopy(apiKey, "apiKey")}
                      className="p-2 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 hover:bg-amber-100 dark:hover:bg-amber-900/30 rounded-lg transition-colors"
                    >
                      {copied === "apiKey" ? <Check size={16} /> : <Copy size={16} />}
                    </button>
                  </div>
                  <p className="text-xs text-amber-700 dark:text-amber-300 mt-2">
                    Bu API key'i güvenli bir yerde saklayın. Güvenlik nedeniyle tekrar gösterilmeyecektir.
                  </p>
                </div>
              )}

              {isEnterprise && packages.length > 0 && (
                <div>
                  <label className="text-xs text-slate-500 dark:text-slate-400 mb-1 block">Enterprise Paketleri</label>
                  <div className="flex flex-wrap gap-2">
                    {packages.map((pkg) => (
                      <span
                        key={pkg}
                        className="px-3 py-1 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300 rounded-lg text-xs font-medium"
                      >
                        {pkg}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {description && (
                <div>
                  <label className="text-xs text-slate-500 dark:text-slate-400 mb-1 block">Açıklama</label>
                  <p className="text-sm text-slate-700 dark:text-slate-300">{description}</p>
                </div>
              )}
            </div>
          </div>

          {/* SDK Kurulum Talimatları */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <Code size={16} />
              SDK Kurulum
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Aşağıdaki adımları kendi boş Node projenizde izleyin:
            </p>

            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300">1. .env</label>
                  <button
                    onClick={() => handleCopy(envSnippet, "env")}
                    className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                  >
                    {copied === "env" ? <Check size={12} /> : <Copy size={12} />}
                    Kopyala
                  </button>
                </div>
                <pre className="bg-slate-100 dark:bg-slate-800 text-xs p-3 rounded-md overflow-x-auto text-slate-900 dark:text-slate-100">
                  {envSnippet}
                </pre>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300">2. SDK'yı indirmek için curl</label>
                  <button
                    onClick={() => handleCopy(curlCmd, "curl")}
                    className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                  >
                    {copied === "curl" ? <Check size={12} /> : <Copy size={12} />}
                    Kopyala
                  </button>
                </div>
                <pre className="bg-slate-100 dark:bg-slate-800 text-xs p-3 rounded-md overflow-x-auto text-slate-900 dark:text-slate-100">
                  {curlCmd}
                </pre>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300">3. index.js</label>
                  <button
                    onClick={() => handleCopy(nodeExample, "node")}
                    className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                  >
                    {copied === "node" ? <Check size={12} /> : <Copy size={12} />}
                    Kopyala
                  </button>
                </div>
                <pre className="bg-slate-100 dark:bg-slate-800 text-xs p-3 rounded-md overflow-x-auto text-slate-900 dark:text-slate-100">
                  {nodeExample}
                </pre>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
