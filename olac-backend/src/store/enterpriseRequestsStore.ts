export interface EnterpriseRequest {
  id: string;
  username: string;
  companyName: string;
  useCase: string;
  expectedVolume: string;
  contactEmail: string;
  createdAt: string;
  status: "pending" | "approved" | "rejected";
  targetPlan?: "PRO" | "ENTERPRISE";
}

export const ENTERPRISE_REQUESTS: EnterpriseRequest[] = [];

export function addEnterpriseRequest(req: EnterpriseRequest) {
  ENTERPRISE_REQUESTS.push(req);
}

export function updateEnterpriseRequestStatus(id: string, status: "approved" | "rejected") {
    const req = ENTERPRISE_REQUESTS.find(r => r.id === id);
    if (req) {
        req.status = status;
    }
}
