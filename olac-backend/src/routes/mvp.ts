import { Router, Request, Response, NextFunction } from 'express';

const router = Router();

// ---- 1) Fake auth middleware (MVP) ----
const fakeAuth = (req: Request, res: Response, next: NextFunction) => {
  // @ts-ignore - extending request object for MVP
  req.project = {
    id: "demo-project",
    plan: "FREE",
    ownerUserId: "demo-user",
  };
  next();
};

// ---- 2) OLAC core endpoint'ler (çok basit stub) ----

// Cüzdan kaydı (örnek)
router.post("/v1/wallets/register", fakeAuth, async (req: Request, res: Response) => {
  const { wallet_address, network, guardians, threshold } = req.body;

  // @ts-ignore
  const project = req.project;

  console.log("[OLAC] register_wallet called", {
    project,
    wallet_address,
    network,
    guardians,
    threshold,
  });

  return res.json({
    wallet_address,
    network,
    threshold,
    guardians,
    tx_digest: "MOCK_TX_DIGEST",
  });
});

// Recovery request (örnek)
router.post("/v1/recovery/request", fakeAuth, async (req: Request, res: Response) => {
  const { wallet_address, new_owner, reason } = req.body;

    // @ts-ignore
  const project = req.project;

  console.log("[OLAC] recovery_request called", {
    project,
    wallet_address,
    new_owner,
    reason,
  });

  return res.json({
    request_id: "MOCK_REQ_1",
    wallet_address,
    new_owner,
    status: "PENDING",
    tx_digest: "MOCK_TX_DIGEST",
  });
});

// ---- 3) SDK / paket indirme endpoint'i ----
router.get("/install/sdk-node", (req: Request, res: Response) => {
  // Bu endpoint "olacClient.js" dosyasının içeriğini dönecek
  // Content-Type olarak JS döndürelim
  res.setHeader("Content-Type", "application/javascript");

  const sdkSource = `
// Auto-generated OLAC SDK (MVP)
// curl ile indir: curl -o olacClient.js YOUR_BACKEND_URL/install/sdk-node

export class OlacClient {
  /**
   * @param {Object} opts
   * @param {string} opts.apiKey - OLAC API key
   * @param {string} [opts.baseUrl] - Backend base URL (varsayılan: window.location.origin / localhost)
   */
  constructor({ apiKey, baseUrl }) {
    this.apiKey = apiKey;
    this.baseUrl =
      baseUrl || (typeof window !== "undefined"
        ? window.location.origin + "/v1"
        : "http://localhost:3000/v1");
  }

  // Internal helper
  async _request(path, options = {}) {
    const url = this.baseUrl + path;

    const res = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + this.apiKey,
        ...(options.headers || {}),
      },
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error("OLAC API error: " + res.status + " " + text);
    }

    return res.json();
  }

  // ---- WALLET APIs ----

  /**
   * Cüzdan + guardian'ları OLAC'a kaydet
   */
  async registerWallet({ walletAddress, network, guardians, threshold }) {
    return this._request("/wallets/register", {
      method: "POST",
      body: JSON.stringify({
        wallet_address: walletAddress,
        network,
        guardians,
        threshold,
      }),
    });
  }

  // ---- RECOVERY APIs ----

  /**
   * Recovery isteği aç
   */
  async requestRecovery({ walletAddress, newOwner, reason }) {
    return this._request("/recovery/request", {
      method: "POST",
      body: JSON.stringify({
        wallet_address: walletAddress,
        new_owner: newOwner,
        reason,
      }),
    });
  }
}

// CommonJS export (Node ortamları için)
module.exports = { OlacClient };
`;

  res.send(sdkSource);
});

// ---- 4) Proje oluşturma endpoint'i ----
router.post("/api/mvp/projects", fakeAuth, async (req: Request, res: Response) => {
  const { name, description, plan, ownerAddress, packages } = req.body;

  // @ts-ignore
  const project = req.project;

  console.log("[OLAC] create_project called", {
    project,
    name,
    description,
    plan,
    ownerAddress,
    packages,
  });

  // Mock project ID ve API key oluştur
  const projectId = `proj_${Date.now()}_${Math.random().toString(36).substring(7)}`;
  const apiKey = `olk_${plan === "enterprise" ? "live" : "test"}_${Math.random().toString(36).substring(2, 15)}`;

  return res.json({
    projectId,
    apiKey,
    plan: plan || "free",
    packages: packages || ["node-sdk"],
    name,
    description,
    ownerAddress,
  });
});

export default router;
