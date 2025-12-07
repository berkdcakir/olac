import { Router } from "express";
import { API_USAGE_LOGS } from "../store/apiUsageStore";
import { ApiUsageLog } from "../models/apiUsage";
// import { requireAdmin } from "../middleware/requireAdmin"; // Middleware varsa açın

const router = Router();

type StatusGroup = "2xx" | "4xx" | "5xx" | "other";

interface LogFilter {
  from?: Date;
  to?: Date;
  projectId?: string;
  plan?: "free" | "enterprise";
  statusGroup?: StatusGroup;
  pathPrefix?: string;
}

// ---- Helper: status kodunu gruplandır ----
function getStatusGroup(code: number): StatusGroup {
  if (code >= 200 && code < 300) return "2xx";
  if (code >= 400 && code < 500) return "4xx";
  if (code >= 500 && code < 600) return "5xx";
  return "other";
}

// ---- Helper: filtre uygula ----
function applyFilters(logs: ApiUsageLog[], filter: LogFilter): ApiUsageLog[] {
  return logs.filter((log) => {
    const ts = new Date(log.createdAt).getTime();

    if (filter.from && ts < filter.from.getTime()) return false;
    if (filter.to && ts > filter.to.getTime()) return false;

    if (filter.projectId && log.projectId !== filter.projectId) return false;
    if (filter.plan && log.plan !== filter.plan) return false;

    if (filter.statusGroup) {
      if (getStatusGroup(log.statusCode) !== filter.statusGroup) return false;
    }

    if (filter.pathPrefix && !log.path.startsWith(filter.pathPrefix)) {
      return false;
    }

    return true;
  });
}

// ---- GET /api/admin/logs/summary ----
// örnek: /api/admin/logs/summary?from=2025-12-01&plan=free
router.get("/summary", (req, res) => {
  const { from, to, projectId, plan, statusGroup, pathPrefix } = req.query;

  const filter: LogFilter = {};
  if (from && typeof from === "string") {
    filter.from = new Date(from);
  }
  if (to && typeof to === "string") {
    filter.to = new Date(to);
  }
  if (projectId && typeof projectId === "string") {
    filter.projectId = projectId;
  }
  if (plan === "free" || plan === "enterprise") {
    filter.plan = plan;
  }
  if (
    statusGroup === "2xx" ||
    statusGroup === "4xx" ||
    statusGroup === "5xx" ||
    statusGroup === "other"
  ) {
    filter.statusGroup = statusGroup;
  }
  if (pathPrefix && typeof pathPrefix === "string") {
    filter.pathPrefix = pathPrefix;
  }

  const filtered = applyFilters(API_USAGE_LOGS, filter);

  const totalCount = filtered.length;
  const avgLatencyMs =
    totalCount === 0
      ? 0
      : filtered.reduce((sum, l) => sum + l.responseTimeMs, 0) / totalCount;

  const errorCount = filtered.filter((l) => l.statusCode >= 400).length;
  const errorRate = totalCount === 0 ? 0 : errorCount / totalCount;

  // ---- Time series: günlük bazda ----
  const tsMap = new Map<string, number>();
  filtered.forEach((log) => {
    const d = new Date(log.createdAt);
    const key = d.toISOString().slice(0, 10); // YYYY-MM-DD
    tsMap.set(key, (tsMap.get(key) ?? 0) + 1);
  });

  const timeseries = Array.from(tsMap.entries())
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([date, count]) => ({ date, count }));

  // ---- Proje bazında ----
  const projectMap = new Map<string, number>();
  filtered.forEach((log) => {
    projectMap.set(log.projectId, (projectMap.get(log.projectId) ?? 0) + 1);
  });
  const byProject = Array.from(projectMap.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([projectId, count]) => ({ projectId, count }));

  // ---- Status group bazında ----
  const statusMap = new Map<StatusGroup, number>();
  filtered.forEach((log) => {
    const g = getStatusGroup(log.statusCode);
    statusMap.set(g, (statusMap.get(g) ?? 0) + 1);
  });
  const byStatusGroup: { group: StatusGroup; count: number }[] = [
    "2xx",
    "4xx",
    "5xx",
    "other",
  ].map((g) => ({ group: g as StatusGroup, count: statusMap.get(g as StatusGroup) ?? 0 }));

  // ---- Path bazında (en çok kullanılan ilk 10 endpoint) ----
  const pathMap = new Map<string, number>();
  filtered.forEach((log) => {
    pathMap.set(log.path, (pathMap.get(log.path) ?? 0) + 1);
  });
  const byPath = Array.from(pathMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([path, count]) => ({ path, count }));

  res.json({
    totalCount,
    avgLatencyMs,
    errorRate,
    timeseries,
    byProject,
    byStatusGroup,
    byPath,
  });
});

// ---- GET /api/admin/logs/list ----
// örnek: /api/admin/logs/list?page=1&pageSize=50&plan=free
router.get("/list", (req, res) => {
  const { from, to, projectId, plan, statusGroup, pathPrefix } = req.query;
  const page = Number(req.query.page ?? 1);
  const pageSize = Number(req.query.pageSize ?? 50);

  const filter: LogFilter = {};
  if (from && typeof from === "string") filter.from = new Date(from);
  if (to && typeof to === "string") filter.to = new Date(to);
  if (projectId && typeof projectId === "string") filter.projectId = projectId;
  if (plan === "free" || plan === "enterprise") filter.plan = plan;
  if (
    statusGroup === "2xx" ||
    statusGroup === "4xx" ||
    statusGroup === "5xx" ||
    statusGroup === "other"
  ) {
    filter.statusGroup = statusGroup;
  }
  if (pathPrefix && typeof pathPrefix === "string") {
    filter.pathPrefix = pathPrefix;
  }

  const filtered = applyFilters(API_USAGE_LOGS, filter).sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const total = filtered.length;
  const start = (page - 1) * pageSize;
  const end = start + pageSize;
  const items = filtered.slice(start, end);

  res.json({
    total,
    page,
    pageSize,
    items,
  });
});

export default router;
