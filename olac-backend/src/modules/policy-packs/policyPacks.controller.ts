import { Router, Request, Response } from 'express';
import { policyPacks } from './policyPacks.data';

const router = Router();

/**
 * GET /api/policy-packs
 * Tüm policy pack'leri döndürür
 */
router.get('/', (req: Request, res: Response) => {
  try {
    res.json(policyPacks);
  } catch (error) {
    res.status(500).json({
      error: 'Internal server error',
    });
  }
});

/**
 * GET /api/policy-packs/:id
 * Tek policy pack'i döndürür
 */
router.get('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const pack = policyPacks.find((p) => p.id === id);

    if (!pack) {
      return res.status(404).json({
        error: 'Policy pack not found',
      });
    }

    res.json(pack);
  } catch (error) {
    res.status(500).json({
      error: 'Internal server error',
    });
  }
});

export default router;

