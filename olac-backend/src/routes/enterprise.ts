import { Router } from "express";
import { randomUUID } from "crypto";
import { 
    addEnterpriseRequest, 
    ENTERPRISE_REQUESTS, 
    updateEnterpriseRequestStatus 
} from "../store/enterpriseRequestsStore";
import { setUserPlan, getUserPlan } from "../store/userPlanStore";

const router = Router();

// ---- PUBLIC / USER ENDPOINTS ----

// POST /api/enterprise-requests
router.post("/requests", (req, res) => {
    const { username, companyName, useCase, expectedVolume, contactEmail, targetPlan } = req.body;

    if (!username || !companyName || !contactEmail) {
        return res.status(400).json({ error: "Eksik bilgi." });
    }

    const newReq = {
        id: randomUUID(),
        username,
        companyName,
        useCase,
        expectedVolume,
        contactEmail,
        createdAt: new Date().toISOString(),
        status: "pending" as const,
        targetPlan: targetPlan || "ENTERPRISE"
    };

    addEnterpriseRequest(newReq);

    res.json({ ok: true, request: newReq });
});

// GET /api/users/:username/plan
router.get("/users/:username/plan", (req, res) => {
    const { username } = req.params;
    const plan = getUserPlan(username);
    res.json({ username, plan });
});

// GET /api/users/:username/usage
router.get("/users/:username/usage", (req, res) => {
    const { username } = req.params;
    const plan = getUserPlan(username);
    
    let usage;

    if (plan === "FREE") {
        usage = {
            projectsUsed: 1,
            maxProjects: 1,
            apiKeysUsed: 2,
            maxApiKeys: 3,
            dailyRequestsUsed: 450,
            dailyRequestsLimit: 10000,
            logRetentionDays: 7
        };
    } else if (plan === "PRO") {
        usage = {
            projectsUsed: 3,
            maxProjects: 5,
            apiKeysUsed: 8,
            maxApiKeys: 10,
            dailyRequestsUsed: 12500,
            dailyRequestsLimit: 100000,
            logRetentionDays: 30
        };
    } else { // ENTERPRISE
        usage = {
            projectsUsed: 12,
            maxProjects: 9999, // Sınırsız
            apiKeysUsed: 45,
            maxApiKeys: 9999, // Sınırsız
            dailyRequestsUsed: 125000,
            dailyRequestsLimit: 1000000,
            logRetentionDays: 90
        };
    }

    res.json(usage);
});


// ---- ADMIN ENDPOINTS ----

// GET /api/admin/enterprise-requests
router.get("/admin/requests", (req, res) => {
    // Admin check middleware buraya gelir
    res.json(ENTERPRISE_REQUESTS.slice().reverse());
});

// POST /api/admin/enterprise-requests/:id/status
router.post("/admin/requests/:id/status", (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    if (status !== "approved" && status !== "rejected") {
        return res.status(400).json({ error: "Geçersiz durum." });
    }

    updateEnterpriseRequestStatus(id, status);
    res.json({ ok: true });
});

// POST /api/admin/users/:username/plan
router.post("/admin/users/:username/plan", (req, res) => {
    const { username } = req.params;
    const { plan } = req.body;

    if (!["FREE", "ENTERPRISE", "PRO"].includes(plan)) {
        return res.status(400).json({ error: "Geçersiz plan." });
    }

    setUserPlan(username, plan);
    res.json({ ok: true, plan });
});

export default router;
