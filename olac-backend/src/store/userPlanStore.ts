// Basit in-memory user store
// Gerçekte DB olur.

export interface UserRecord {
    username: string;
    suiAddress: string;
    plan: "FREE" | "ENTERPRISE" | "PRO";
}

const USERS: UserRecord[] = [
    { 
        username: "user", 
        suiAddress: "0xa1b2c3d4e5f60718293a4b5c6d7e8f901234567890abcdef1234567890abcdef", // Mock Free User
        plan: "FREE" 
    },
    { 
        username: "superuser", 
        suiAddress: "0x11223344556677889900aabbccddeeff11223344556677889900aabbccddeeff", // Mock Enterprise User
        plan: "ENTERPRISE" 
    },
    { 
        username: "prouser", 
        suiAddress: "0x77889900aabbccddeeff11223344556677889900aabbccddeeff1122334455", // Mock Pro User
        plan: "PRO" 
    }
];

export function getUser(username: string): UserRecord | undefined {
    return USERS.find(u => u.username === username);
}

export function getUserPlan(username: string): "FREE" | "ENTERPRISE" | "PRO" {
    return getUser(username)?.plan || "FREE";
}

export function setUserPlan(username: string, plan: "FREE" | "ENTERPRISE" | "PRO") {
    const user = getUser(username);
    if (user) {
        user.plan = plan;
    } else {
        // Yeni kullanıcı (mock)
        USERS.push({
            username,
            suiAddress: `0x${Date.now().toString(16).padEnd(64, '0')}`,
            plan
        });
    }
}
