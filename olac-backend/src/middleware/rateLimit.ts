import { Request, Response, NextFunction } from "express";
import { ApiKeyContext } from "./apiKeyAuth";

type Plan = "free" | "enterprise" | "pro";

interface RateLimitConfig {
  perMinute: number;
  perDay: number;
}

const RATE_LIMITS: Record<Plan, RateLimitConfig> = {
  free: {
    perMinute: 30,
    perDay: 2000,
  },
  pro: { // Pro planı için ara bir değer
    perMinute: 100,
    perDay: 10000,
  },
  enterprise: {
    perMinute: 300,
    perDay: 200_000,
  },
};

interface UsageCounter {
  keyId: string;
  minuteWindowStart: number;
  minuteCount: number;

  dayWindowStart: number;
  dayCount: number;
}

const counters = new Map<string, UsageCounter>();

function getCounter(key: ApiKeyContext, now: number): UsageCounter {
  let c = counters.get(key.id);
  if (!c) {
    c = {
      keyId: key.id,
      minuteWindowStart: now,
      minuteCount: 0,
      dayWindowStart: now,
      dayCount: 0,
    };
    counters.set(key.id, c);
    return c;
  }

  // minute window reset (60 sn)
  if (now - c.minuteWindowStart >= 60_000) {
    c.minuteWindowStart = now;
    c.minuteCount = 0;
  }

  // day window reset (24 saat)
  if (now - c.dayWindowStart >= 24 * 60 * 60 * 1000) {
    c.dayWindowStart = now;
    c.dayCount = 0;
  }

  return c;
}

export function rateLimitForApiKey(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const key = req.apiKey;
  if (!key) {
    return res.status(500).json({ error: "API key context bulunamadı." });
  }

  const cfg = RATE_LIMITS[key.plan] || RATE_LIMITS.free;
  const now = Date.now();
  const c = getCounter(key, now);

  if (c.minuteCount >= cfg.perMinute) {
    return res.status(429).json({
      error: "Dakikalık istek limiti aşıldı.",
      limit: cfg.perMinute,
      window: "minute",
    });
  }

  if (c.dayCount >= cfg.perDay) {
    return res.status(429).json({
      error: "Günlük istek limiti aşıldı.",
      limit: cfg.perDay,
      window: "day",
    });
  }

  // Henüz sınır aşılmadı → sayaç arttır
  c.minuteCount++;
  c.dayCount++;

  next();
}
