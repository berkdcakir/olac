import { ApiUsageLog } from "../models/apiUsage";

export const API_USAGE_LOGS: ApiUsageLog[] = [];

export function addUsageLog(log: ApiUsageLog) {
  API_USAGE_LOGS.push(log);

  // Memory şişmesini önlemek için son 10.000 kayıt
  if (API_USAGE_LOGS.length > 10_000) {
    API_USAGE_LOGS.shift();
  }
}
