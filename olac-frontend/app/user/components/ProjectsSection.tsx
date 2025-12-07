'use client';
import { useState, useEffect } from "react";
import type { UserSession } from "@/lib/authUser";
import { Plus, Loader2 } from "lucide-react";
import { ProjectApiKeysDrawer } from "./ProjectApiKeysDrawer";
import { CreateProjectDialog } from "./CreateProjectDialog";
import { ProjectDetailsDrawer } from "./ProjectDetailsDrawer";

type Props = { session: UserSession };

interface Project {
  id: string;
  name: string;
  smartAccount: string;
  createdAt: string;
  status: "active" | "paused" | "closed";
}

export function ProjectsSection({ session }: Props) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [newProjectDetails, setNewProjectDetails] = useState<{
    projectId: string;
    apiKey: string;
    plan: "FREE" | "PRO" | "ENTERPRISE";
    packages?: string[];
    name: string;
    description?: string;
  } | null>(null);

  const isFree = session.plan === "FREE";
  
  let projectLimit = 5; // Free
  if (session.plan === "PRO") projectLimit = 20;
  if (session.plan === "ENTERPRISE") projectLimit = 9999; // Sınırsız (UI için)

  const fetchProjects = async () => {
      try {
          const res = await fetch('/api/projects', {
              headers: {
                  'x-olac-user': session.username
              }
          });
          const data = await res.json();
          setProjects(data.projects);
      } catch (e) {
          console.error("Failed to fetch projects", e);
      } finally {
          setLoading(false);
      }
  };

  useEffect(() => {
    fetchProjects();
  }, [session.username]);

  const limitReached = projects.length >= projectLimit;
  const displayLimit = projectLimit > 1000 ? "Sınırsız" : projectLimit;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Projelerim</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            OLAC üzerinden Sui akıllı hesap projelerinizi yönetin.
          </p>
        </div>

        <div className="flex flex-col items-end">
          <CreateProjectDialog 
            plan={session.plan} 
            onSuccess={fetchProjects}
            onProjectCreated={(details) => {
              setNewProjectDetails(details);
              fetchProjects();
            }}
          />
          <span className="mt-2 text-xs text-slate-500 dark:text-slate-400 font-medium">
             Limit: {projects.length} / {displayLimit}
          </span>
          {limitReached && (
            <span className="mt-1 text-xs text-red-500 font-medium">
              Plan limitine ulaştınız.
            </span>
          )}
        </div>
      </div>

      {error && (
        <div className="text-sm text-red-600 bg-red-50 border border-red-100 dark:bg-red-900/20 dark:border-red-800 dark:text-red-200 rounded-xl px-4 py-2">
          {error}
        </div>
      )}

      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
        {loading ? (
            <div className="p-8 text-center text-slate-500">Yükleniyor...</div>
        ) : projects.length === 0 ? (
          <div className="p-8 text-sm text-slate-500 dark:text-slate-400 text-center">
            Henüz bir projeniz yok. Üstteki{" "}
            <span className="font-medium text-indigo-600 dark:text-indigo-400">
              “Yeni Proje Oluştur”
            </span>{" "}
            butonuna tıklayarak ilk projenizi oluşturun.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
                <thead>
                <tr className="text-xs text-slate-400 text-left border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
                    <th className="py-3 px-6 font-medium">Proje Adı</th>
                    <th className="py-3 px-6 font-medium">Akıllı Hesap</th>
                    <th className="py-3 px-6 font-medium">Durum</th>
                    <th className="py-3 px-6 font-medium">Oluşturulma</th>
                    <th className="py-3 px-6 font-medium text-right">İşlemler</th>
                </tr>
                </thead>
                <tbody>
                {projects.map((p) => (
                    <tr key={p.id} className="border-b border-slate-50 dark:border-slate-800 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="py-3 px-6">
                        <div className="font-medium text-slate-800 dark:text-slate-200">{p.name}</div>
                        <div className="text-xs text-slate-400">ID: {p.id}</div>
                    </td>
                    <td className="py-3 px-6">
                        <span className="font-mono text-xs text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">
                        {p.smartAccount}
                        </span>
                    </td>
                    <td className="py-3 px-6">
                        <span
                        className={
                            "inline-flex items-center px-2.5 py-0.5 text-xs font-medium rounded-full " +
                            (p.status === "active"
                            ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                            : "bg-gray-100 text-gray-800")
                        }
                        >
                        {p.status === "active" ? "Aktif" : "Kapalı"}
                        </span>
                    </td>
                    <td className="py-3 px-6 text-xs text-slate-500 dark:text-slate-400">
                        {new Date(p.createdAt).toLocaleDateString("tr-TR")}
                    </td>
                    <td className="py-3 px-6 text-right">
                        <button
                            onClick={() => setSelectedProject(p)}
                            className="text-xs font-medium text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-900/20 dark:text-indigo-400 dark:hover:bg-indigo-900/40 px-3 py-1.5 rounded-lg transition-colors"
                        >
                            API Anahtarları
                        </button>
                    </td>
                    </tr>
                ))}
                </tbody>
            </table>
          </div>
        )}
      </div>

      {isFree && (
        <div className="bg-indigo-50 border border-indigo-100 dark:bg-indigo-900/20 dark:border-indigo-800 rounded-2xl p-4 text-xs text-indigo-900 dark:text-indigo-200">
          <b>Free Plan Özeti:</b>
          <ul className="mt-1 list-disc list-inside space-y-0.5 opacity-80">
            <li>En fazla 5 OLAC projesi.</li>
            <li>Temel kurtarma ve guardian yönetimi.</li>
            <li>
              API anahtarları, webhook’lar ve gelişmiş loglama Enterprise
              planında açılır.
            </li>
          </ul>
        </div>
      )}

      {selectedProject && (
        <ProjectApiKeysDrawer
          project={selectedProject}
          session={session}
          onClose={() => setSelectedProject(null)}
        />
      )}

      {newProjectDetails && (
        <ProjectDetailsDrawer
          details={newProjectDetails}
          session={session}
          onClose={() => setNewProjectDetails(null)}
        />
      )}
    </div>
  );
}
