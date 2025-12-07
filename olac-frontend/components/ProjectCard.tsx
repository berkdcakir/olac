import Link from 'next/link';
import { Project } from '@/lib/types';
import Badge from './Badge';

interface ProjectCardProps {
  project: Project;
}

export default function ProjectCard({ project }: ProjectCardProps) {
  const shortAddress = `${project.ownerAddress.slice(0, 6)}...${project.ownerAddress.slice(-4)}`;

  return (
    <Link href={`/projects/${project.id}`}>
      <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 shadow-sm transition-all hover:border-slate-700 hover:shadow-md">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-white">{project.name}</h3>
            <p className="mt-1 text-sm text-slate-400">Owner: {shortAddress}</p>
          </div>
          <Badge plan={project.plan} />
        </div>
        <div className="mt-3 text-xs text-slate-500">
          Created: {new Date(project.createdAt).toLocaleDateString()}
        </div>
      </div>
    </Link>
  );
}

