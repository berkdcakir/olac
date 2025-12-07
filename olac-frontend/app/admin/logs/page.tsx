'use client';

import React, { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

// Backend URL'i - Prod'da env'den gelmeli
const API_BASE_URL = "http://localhost:4000";

type StatusGroup = "2xx" | "4xx" | "5xx" | "other";

interface SummaryResponse {
  totalCount: number;
  avgLatencyMs: number;
  errorRate: number;
  timeseries: { date: string; count: number }[];
  byProject: { projectId: string; count: number }[];
  byStatusGroup: { group: StatusGroup; count: number }[];
  byPath: { path: string; count: number }[];
}

interface UsageLog {
  id: string;
  apiKeyId: string;
  projectId: string;
  ownerAddress: string;
  plan: "free" | "enterprise";
  method: string;
  path: string;
  statusCode: number;
  responseTimeMs: number;
  createdAt: string;
}

interface ListResponse {
  total: number;
  page: number;
  pageSize: number;
  items: UsageLog[];
}

const STATUS_COLORS: Record<StatusGroup, string> = {
  "2xx": "#16a34a",
  "4xx": "#eab308",
  "5xx": "#dc2626",
  other: "#6b7280",
};

export default function AdminLogsPage() {
  // ---- Filtre state ----
  const [from, setFrom] = useState<string>("");
  const [to, setTo] = useState<string>("");
  const [plan, setPlan] = useState<"" | "free" | "enterprise">("");
  const [statusGroup, setStatusGroup] = useState<"" | StatusGroup>("");
  const [projectId, setProjectId] = useState<string>("");
  const [pathPrefix, setPathPrefix] = useState<string>("");

  // ---- Data state ----
  const [summary, setSummary] = useState<SummaryResponse | null>(null);
  const [list, setList] = useState<ListResponse | null>(null);
  const [page, setPage] = useState<number>(1);
  const [pageSize] = useState<number>(50);

  const [loading, setLoading] = useState<boolean>(false);

  // Filtre değişince page'i resetle
  useEffect(() => {
    setPage(1);
  }, [from, to, plan, statusGroup, projectId, pathPrefix]);

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [from, to, plan, statusGroup, projectId, pathPrefix, page]);

  const buildQuery = () => {
    const params = new URLSearchParams();
    if (from) params.append("from", from);
    if (to) params.append("to", to);
    if (plan) params.append("plan", plan);
    if (statusGroup) params.append("statusGroup", statusGroup);
    if (projectId) params.append("projectId", projectId);
    if (pathPrefix) params.append("pathPrefix", pathPrefix);
    params.append("page", String(page));
    params.append("pageSize", String(pageSize));
    return params.toString();
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      const query = buildQuery();

      const [summaryRes, listRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/admin/logs/summary?${query}`, {
        //   credentials: "include", // CORS + auth middleware varsa
        }),
        fetch(`${API_BASE_URL}/api/admin/logs/list?${query}`, {
        //   credentials: "include",
        }),
      ]);

      if (!summaryRes.ok || !listRes.ok) {
        console.error("Log API error", summaryRes.status, listRes.status);
        setLoading(false);
        return;
      }

      const summaryData: SummaryResponse = await summaryRes.json();
      const listData: ListResponse = await listRes.json();

      setSummary(summaryData);
      setList(listData);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const resetFilters = () => {
    setFrom("");
    setTo("");
    setPlan("");
    setStatusGroup("");
    setProjectId("");
    setPathPrefix("");
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">Kullanım Logları</h1>
        <button
          onClick={fetchData}
          className="px-3 py-1.5 rounded-md border border-slate-200 dark:border-slate-800 text-sm hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          Yenile
        </button>
      </div>

      {/* Filtreler */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-4 bg-white dark:bg-slate-900 shadow-sm space-y-4">
        <div className="flex flex-wrap gap-4">
          <div className="flex flex-col">
            <label className="text-xs text-slate-500 dark:text-slate-400 mb-1">Başlangıç</label>
            <input
              type="date"
              className="border border-slate-200 dark:border-slate-700 bg-transparent rounded-md px-2 py-1 text-sm dark:text-white"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            />
          </div>
          <div className="flex flex-col">
            <label className="text-xs text-slate-500 dark:text-slate-400 mb-1">Bitiş</label>
            <input
              type="date"
              className="border border-slate-200 dark:border-slate-700 bg-transparent rounded-md px-2 py-1 text-sm dark:text-white"
              value={to}
              onChange={(e) => setTo(e.target.value)}
            />
          </div>
          <div className="flex flex-col">
            <label className="text-xs text-slate-500 dark:text-slate-400 mb-1">Plan</label>
            <select
              className="border border-slate-200 dark:border-slate-700 bg-transparent rounded-md px-2 py-1 text-sm dark:text-white"
              value={plan}
              onChange={(e) =>
                setPlan(e.target.value as "" | "free" | "enterprise")
              }
            >
              <option value="">Tümü</option>
              <option value="free">Free</option>
              <option value="enterprise">Enterprise</option>
            </select>
          </div>
          <div className="flex flex-col">
            <label className="text-xs text-slate-500 dark:text-slate-400 mb-1">Status Grubu</label>
            <select
              className="border border-slate-200 dark:border-slate-700 bg-transparent rounded-md px-2 py-1 text-sm dark:text-white"
              value={statusGroup}
              onChange={(e) =>
                setStatusGroup(
                  e.target.value as "" | "2xx" | "4xx" | "5xx" | "other"
                )
              }
            >
              <option value="">Tümü</option>
              <option value="2xx">2xx (Başarılı)</option>
              <option value="4xx">4xx (İstemci Hataları)</option>
              <option value="5xx">5xx (Sunucu Hataları)</option>
              <option value="other">Diğer</option>
            </select>
          </div>
          <div className="flex flex-col">
            <label className="text-xs text-slate-500 dark:text-slate-400 mb-1">Project ID</label>
            <input
              className="border border-slate-200 dark:border-slate-700 bg-transparent rounded-md px-2 py-1 text-sm dark:text-white placeholder-slate-400"
              placeholder="Proje ID"
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
            />
          </div>
          <div className="flex flex-col">
            <label className="text-xs text-slate-500 dark:text-slate-400 mb-1">Path Prefix</label>
            <input
              className="border border-slate-200 dark:border-slate-700 bg-transparent rounded-md px-2 py-1 text-sm dark:text-white placeholder-slate-400"
              placeholder="/v1/olac"
              value={pathPrefix}
              onChange={(e) => setPathPrefix(e.target.value)}
            />
          </div>
        </div>
        <div className="flex gap-3">
          <button
            onClick={resetFilters}
            className="px-3 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-sm hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            Filtreleri Sıfırla
          </button>
        </div>
      </div>

      {/* KPI kartları */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 shadow-sm p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">Toplam İstek</div>
          <div className="text-2xl font-semibold text-slate-900 dark:text-white">
            {summary ? summary.totalCount : "-"}
          </div>
        </div>
        <div className="border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 shadow-sm p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">
            Ortalama Yanıt Süresi (ms)
          </div>
          <div className="text-2xl font-semibold text-slate-900 dark:text-white">
            {summary ? summary.avgLatencyMs.toFixed(1) : "-"}
          </div>
        </div>
        <div className="border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 shadow-sm p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">Hata Oranı</div>
          <div className="text-2xl font-semibold text-slate-900 dark:text-white">
            {summary ? (summary.errorRate * 100).toFixed(1) + "%" : "-"}
          </div>
        </div>
      </div>

      {loading && (
        <div className="text-sm text-slate-500 text-center py-4">Veriler yükleniyor...</div>
      )}

      {/* Grafikler */}
      {summary && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* Zaman serisi */}
          <div className="border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 shadow-sm p-4">
            <div className="text-sm font-medium mb-2 text-slate-900 dark:text-white">
              Günlük İstek Sayısı
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={summary.timeseries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                  <XAxis dataKey="date" fontSize={10} stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" fontSize={10} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc' }}
                    itemStyle={{ color: '#f8fafc' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="count"
                    stroke="#0f766e"
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Proje bazında */}
          <div className="border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 shadow-sm p-4">
            <div className="text-sm font-medium mb-2 text-slate-900 dark:text-white">
              Proje Bazında İstek Sayısı (Top 10)
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={summary.byProject}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                  <XAxis
                    dataKey="projectId"
                    tick={false}
                    interval={0}
                    height={40}
                    stroke="#94a3b8"
                  />
                  <YAxis stroke="#94a3b8" fontSize={10} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc' }}
                    itemStyle={{ color: '#f8fafc' }}
                    cursor={{fill: '#334155', opacity: 0.2}}
                  />
                  <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Status dağılımı */}
          <div className="border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 shadow-sm p-4">
            <div className="text-sm font-medium mb-2 text-slate-900 dark:text-white">
              Status Kodu Dağılımı
            </div>
            <div className="h-64 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={summary.byStatusGroup}
                    dataKey="count"
                    nameKey="group"
                    outerRadius={90}
                    innerRadius={60}
                    paddingAngle={5}
                    label
                  >
                    {summary.byStatusGroup.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={STATUS_COLORS[entry.group]}
                      />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc' }}
                    itemStyle={{ color: '#f8fafc' }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Path bazında */}
          <div className="border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 shadow-sm p-4">
            <div className="text-sm font-medium mb-2 text-slate-900 dark:text-white">
              En Çok Kullanılan Endpoint'ler
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={summary.byPath} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                  <XAxis type="number" stroke="#94a3b8" fontSize={10} />
                  <YAxis 
                    type="category" 
                    dataKey="path" 
                    width={150} 
                    stroke="#94a3b8" 
                    fontSize={10}
                    tickFormatter={(value) => value.length > 20 ? value.substring(0, 20) + '...' : value}
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc' }}
                    itemStyle={{ color: '#f8fafc' }}
                    cursor={{fill: '#334155', opacity: 0.2}}
                  />
                  <Bar dataKey="count" fill="#f97316" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Log tablosu */}
      {list && (
        <div className="border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
          <div className="p-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
            <div className="text-sm font-medium text-slate-900 dark:text-white">
              Son Loglar ({list.total} kayıt)
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span>Sayfa {list.page}</span>
              <button
                disabled={list.page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-2 py-1 border border-slate-200 dark:border-slate-700 rounded disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Önceki
              </button>
              <button
                disabled={list.page * list.pageSize >= list.total}
                onClick={() => setPage((p) => p + 1)}
                className="px-2 py-1 border border-slate-200 dark:border-slate-700 rounded disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Sonraki
              </button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-xs text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-medium">Zaman</th>
                  <th className="px-4 py-3 font-medium">Plan</th>
                  <th className="px-4 py-3 font-medium">Proje</th>
                  <th className="px-4 py-3 font-medium">Method</th>
                  <th className="px-4 py-3 font-medium">Path</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Latency</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {list.items.map((log) => {
                  const date = new Date(log.createdAt);
                  const statusColor =
                    log.statusCode >= 500
                      ? "text-red-600 dark:text-red-400"
                      : log.statusCode >= 400
                      ? "text-amber-600 dark:text-amber-400"
                      : "text-emerald-600 dark:text-emerald-400";

                  return (
                    <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                        {date.toLocaleString("tr-TR")}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300 capitalize">{log.plan}</td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300 font-mono text-[10px]">{log.projectId}</td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{log.method}</td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300 font-mono">{log.path}</td>
                      <td className={`px-4 py-3 font-medium ${statusColor}`}>
                        {log.statusCode}
                      </td>
                      <td className="px-4 py-3 text-slate-500 dark:text-slate-400">
                        {log.responseTimeMs.toFixed(1)} ms
                      </td>
                    </tr>
                  );
                })}
                {list.items.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-8 text-center text-slate-500 dark:text-slate-400"
                    >
                      Kayıt bulunamadı.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
