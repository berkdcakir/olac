import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  // SDK içeriğini döndür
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
if (typeof module !== "undefined" && module.exports) {
  module.exports = { OlacClient };
}
`;

  return new NextResponse(sdkSource, {
    status: 200,
    headers: {
      'Content-Type': 'application/javascript',
      'Cache-Control': 'no-cache, no-store, must-revalidate',
    },
  });
}
