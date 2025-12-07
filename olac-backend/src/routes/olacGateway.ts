import { Router } from "express";
import { apiKeyAuth } from "../middleware/apiKeyAuth";
import { rateLimitForApiKey } from "../middleware/rateLimit";
import { apiUsageLogger } from "../middleware/apiUsageLogger";
import { SuiClient, getFullnodeUrl } from "@mysten/sui.js/client";
import { TransactionBlock } from "@mysten/sui.js/transactions";

const router = Router();
// RPC URL env'den yoksa testnet kullan
const client = new SuiClient({ url: process.env.SUI_RPC_URL || getFullnodeUrl("testnet") });

router.post(
  "/execute",
  apiKeyAuth,
  rateLimitForApiKey,
  apiUsageLogger,
  async (req, res) => {
    const key = req.apiKey!;
    const { payload } = req.body as {
      payload: any; // İstemciden gelen işlem detayları
    };

    if (!payload) {
        return res.status(400).json({ ok: false, error: "Payload gerekli." });
    }

    try {
      // NOT: Bu kısım gerçek bir Move çağrısı için örnek teşkil eder.
      // Payload içeriğine göre dinamik TransactionBlock oluşturulabilir.
      // Şimdilik sadece başarılı mock yanıt dönüyoruz çünkü relayer keypair henüz tanımlı değil.

      /*
      const tx = new TransactionBlock();
      tx.moveCall({
          target: `${process.env.PACKAGE_ID}::module::function`,
          arguments: payload.args.map((arg: any) => tx.pure(arg))
      });
      // Relayer imzası gerekecektir...
      */

      // Simüle edilmiş işlem süresi
      await new Promise(r => setTimeout(r, 100));

      return res.json({
        ok: true,
        digest: "mock_tx_digest_" + Date.now(),
        message: "İşlem OLAC Gateway üzerinden başarıyla iletildi.",
        executedBy: key.ownerAddress,
        plan: key.plan
      });

    } catch (e: any) {
      console.error(e);
      return res.status(500).json({
        ok: false,
        error: "OLAC işlemi başarısız oldu.",
        detail: e?.message,
      });
    }
  }
);

export default router;
