export interface ApiUsageLog {
  id: string;
  apiKeyId: string;
  projectId: string;
  ownerAddress: string;
  plan: "free" | "enterprise" | "pro"; // 'pro'yu da ekledim uyumluluk için
  method: string;
  path: string;
  statusCode: number;
  responseTimeMs: number;
  createdAt: string;
}
