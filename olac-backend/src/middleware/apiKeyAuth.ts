import { Request, Response, NextFunction } from "express";
import crypto from "crypto";
import { findActiveKeyByHash } from "../store/apiKeysStore";

export type Plan = "free" | "enterprise" | "pro";

export interface ApiKeyContext {
  id: string;
  ownerAddress: string;
  projectId: string;
  plan: Plan;
  label: string;
}

// Express Request tipini genişletiyoruz
declare global {
  namespace Express {
    interface Request {
      apiKey?: ApiKeyContext;
    }
  }
}

export interface RequestWithApiKey extends Request {
  apiKey?: ApiKeyContext;
}

function sha256(str: string) {
  return crypto.createHash("sha256").update(str).digest("hex");
}

export function apiKeyAuth(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const header = req.header("x-olac-api-key") || req.header("X-OLAC-API-KEY");

  if (!header) {
    return res.status(401).json({
      error: "API key gerekli. Lütfen 'x-olac-api-key' header'ını gönderin.",
    });
  }

  // Header array gelirse ilkini al
  const keyString = Array.isArray(header) ? header[0] : header;
  const hash = sha256(keyString);

  const key = findActiveKeyByHash(hash);
  if (!key) {
    return res.status(401).json({ error: "Geçersiz veya iptal edilmiş API key." });
  }

  req.apiKey = {
    id: key.id,
    ownerAddress: key.ownerAddress,
    projectId: key.projectId,
    plan: key.plan,
    label: key.label,
  };

  next();
}
