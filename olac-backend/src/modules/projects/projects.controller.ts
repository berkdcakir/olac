import { Router, Request, Response } from 'express';
import { projectsService } from './projects.service';
import { CreateProjectInput, ProjectResponse } from './projects.types';

const router = Router();

/**
 * POST /api/projects
 * Yeni proje oluşturur
 */
router.post('/', (req: Request, res: Response) => {
  try {
    const input: CreateProjectInput = req.body;

    // Validation
    if (!input.name || !input.ownerAddress || !input.plan) {
      return res.status(400).json({
        error: 'Missing required fields: name, ownerAddress, plan',
      });
    }

    // Plan validation
    const validPlans = ['free', 'pro', 'enterprise'];
    if (!validPlans.includes(input.plan)) {
      return res.status(400).json({
        error: `Invalid plan. Must be one of: ${validPlans.join(', ')}`,
      });
    }

    // Owner address validation (basit format kontrolü)
    if (!input.ownerAddress.startsWith('0x')) {
      return res.status(400).json({
        error: 'Invalid ownerAddress format. Must start with 0x',
      });
    }

    const project = projectsService.createProject(input);

    // Move snippet oluştur
    const moveSnippet = generateMoveSnippet(project);

    const response: ProjectResponse = {
      ...project,
      moveSnippet,
    };

    res.status(201).json(response);
  } catch (error) {
    if (error instanceof Error) {
      return res.status(400).json({
        error: error.message,
      });
    }
    res.status(500).json({
      error: 'Internal server error',
    });
  }
});

/**
 * GET /api/projects
 * Tüm projeleri veya owner'a göre filtreler
 */
router.get('/', (req: Request, res: Response) => {
  try {
    const ownerAddress = req.query.owner as string | undefined;

    let projects;
    if (ownerAddress) {
      projects = projectsService.listProjectsByOwner(ownerAddress);
    } else {
      projects = projectsService.listProjects();
    }

    // Move snippet'leri ekle
    const response: ProjectResponse[] = projects.map((project) => ({
      ...project,
      moveSnippet: generateMoveSnippet(project),
    }));

    res.json(response);
  } catch (error) {
    res.status(500).json({
      error: 'Internal server error',
    });
  }
});

/**
 * GET /api/projects/:id
 * Tek proje detayını döndürür
 */
router.get('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const project = projectsService.getProjectById(id);

    if (!project) {
      return res.status(404).json({
        error: 'Project not found',
      });
    }

    const response: ProjectResponse = {
      ...project,
      moveSnippet: generateMoveSnippet(project),
    };

    res.json(response);
  } catch (error) {
    res.status(500).json({
      error: 'Internal server error',
    });
  }
});

/**
 * Move snippet oluşturur
 * Move'da project_id ve signature vector<u8> olarak bekleniyor
 * Hex string formatında gönderilmeli
 */
function generateMoveSnippet(project: {
  projectId: string;
  planLevel: number;
  signatureFromOlac: string;
}): string {
  // Project ID'yi hex string'e çevir
  const projectIdHex = Buffer.from(project.projectId, 'utf8').toString('hex');
  
  // Signature'ı base64'den decode edip hex'e çevir
  const signatureBytes = Buffer.from(project.signatureFromOlac, 'base64');
  const signatureHex = signatureBytes.toString('hex');
  
  // Move entry fonksiyonu çağrısı snippet'i
  // Move'da hex string formatı: x"hex_string"
  return `register_project(registry, creator, x"${projectIdHex}", ${project.planLevel}, x"${signatureHex}", ctx);`;
}

export default router;

