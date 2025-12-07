import { Request, Response, NextFunction } from "express";
import { addUsageLog } from "../store/apiUsageStore";
import { randomUUID } from "crypto";

export function apiUsageLogger(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const key = req.apiKey;
  const start = Date.now();

  // response bittikten sonra logla
  res.on("finish", () => {
    if (!key) return;

    const duration = Date.now() - start;

    addUsageLog({
      id: randomUUID(),
      apiKeyId: key.id,
      projectId: key.projectId,
      ownerAddress: key.ownerAddress,
      plan: key.plan,
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      responseTimeMs: duration,
      createdAt: new Date().toISOString(),
    });
  });

  next();
}
