import { v4 as uuidv4 } from 'uuid';
import { CreateProjectInput, Project } from './projects.types';
import { getPlanInfo, getMaxProjectsForPlan } from '../plans/plans.service';
import { signProjectRegistration } from '../../core/signer';

// In-memory storage (MVP için)
const projectsStorage: Map<string, Project> = new Map();

export class ProjectsService {
  /**
   * Yeni proje oluşturur
   */
  createProject(input: CreateProjectInput): Project {
    const planInfo = getPlanInfo(input.plan);
    const maxProjects = getMaxProjectsForPlan(input.plan);

    // Free plan için proje sayısı kontrolü
    if (maxProjects !== undefined) {
      const ownerProjects = this.listProjectsByOwner(input.ownerAddress);
      if (ownerProjects.length >= maxProjects) {
        throw new Error(
          `Free plan allows maximum ${maxProjects} projects. You already have ${ownerProjects.length} projects.`
        );
      }
    }

    // Project ID üret (zincire gidecek ID)
    const projectId = uuidv4().replace(/-/g, ''); // UUID'den tire'leri kaldır

    // Plan level
    const planLevel = planInfo.level;

    // Signature üret
    const signatureFromOlac = signProjectRegistration(
      projectId,
      planLevel,
      input.ownerAddress
    );

    // Project objesi oluştur
    const project: Project = {
      id: uuidv4(),
      name: input.name,
      ownerAddress: input.ownerAddress,
      plan: input.plan,
      planLevel,
      projectId,
      signatureFromOlac,
      createdAt: new Date().toISOString(),
    };

    // Storage'a kaydet
    projectsStorage.set(project.id, project);

    return project;
  }

  /**
   * Tüm projeleri listeler
   */
  listProjects(): Project[] {
    return Array.from(projectsStorage.values());
  }

  /**
   * Belirli bir owner'a ait projeleri listeler
   */
  listProjectsByOwner(ownerAddress: string): Project[] {
    return Array.from(projectsStorage.values()).filter(
      (project) => project.ownerAddress.toLowerCase() === ownerAddress.toLowerCase()
    );
  }

  /**
   * ID'ye göre proje getirir
   */
  getProjectById(id: string): Project | undefined {
    return projectsStorage.get(id);
  }

  /**
   * Project ID'ye göre proje getirir (zincire gidecek ID)
   */
  getProjectByProjectId(projectId: string): Project | undefined {
    return Array.from(projectsStorage.values()).find(
      (p) => p.projectId === projectId
    );
  }
}

export const projectsService = new ProjectsService();

