import crypto from "crypto";

export interface ApiKeyDefinition {
    id: string;
    hash: string;
    ownerAddress: string;
    projectId: string;
    label: string;
    plan: "free" | "pro" | "enterprise";
    createdAt: string;
    revokedAt?: string;
}

// In-memory store
export const API_KEYS: ApiKeyDefinition[] = [
    // Test için örnek bir anahtar
    // Secret: "sk_test_12345" -> Hash'i aşağıda hesaplanacak
    {
        id: "key_1",
        hash: "b039c363574c30c3453b53df4018318288863f820579e28cf69a30283c748956", // sha256("sk_test_12345")
        ownerAddress: "0x123...mock",
        projectId: "proj_1",
        label: "Dev Key",
        plan: "enterprise",
        createdAt: new Date().toISOString()
    }
];

export function addApiKey(key: ApiKeyDefinition) {
    API_KEYS.push(key);
}

export function findActiveKeyByHash(hash: string): ApiKeyDefinition | undefined {
    return API_KEYS.find(k => k.hash === hash && !k.revokedAt);
}
