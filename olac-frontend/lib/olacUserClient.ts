import { SuiClient, getFullnodeUrl } from "@mysten/sui.js/client";
import { TransactionBlock } from "@mysten/sui.js/transactions";

const RPC_URL = process.env.NEXT_PUBLIC_SUI_RPC_URL ?? getFullnodeUrl("testnet");

const OLAC_PACKAGE_ID = process.env.NEXT_PUBLIC_OLAC_PACKAGE_ID;
const USER_REGISTRY_ID = process.env.NEXT_PUBLIC_OLAC_USER_REGISTRY_ID;

const client = new SuiClient({ url: RPC_URL });

export type UserPlanCode = "FREE" | "PRO" | "ENTERPRISE";

export type UserPortalStats = {
  username: string;
  displayName: string;
  plan: UserPlanCode;
  maxProjects: number;
  usedProjects: number;
  canCreateProject: boolean;
};

export interface OverviewResponse {
  address: string;
  plan: UserPlanCode;
  projects: {
    active: number;
    limit: number;
  };
  smartAccounts: {
    count: number;
    limit: number;
  };
  guardians: {
    registered: number;
    pendingRecovery: number;
    maxPerAccount: number;
  };
  events: {
    id: string;
    type: string;
    account: string;
    timestamp: string;
  }[];
}

function mapPlan(code: number): UserPlanCode {
  if (code === 1) return "PRO";
  if (code === 2) return "ENTERPRISE";
  return "FREE";
}

export async function fetchUserPortalStats(
  username: string
): Promise<UserPortalStats | null> {
  try {
      if (!OLAC_PACKAGE_ID || !USER_REGISTRY_ID) {
          console.warn("Missing env vars for user portal, using mocks");
          if (username === "user") {
              return {
                  username: "user",
                  displayName: "Standart Kullanıcı",
                  plan: "FREE",
                  maxProjects: 5,
                  usedProjects: 0,
                  canCreateProject: true
              };
          } else if (username === "superuser") {
               return {
                  username: "superuser",
                  displayName: "Enterprise Kullanıcı",
                  plan: "ENTERPRISE",
                  maxProjects: 9999,
                  usedProjects: 0,
                  canCreateProject: true
              };
          } else if (username === "prouser") {
               return {
                  username: "prouser",
                  displayName: "Pro Kullanıcı",
                  plan: "PRO",
                  maxProjects: 20,
                  usedProjects: 0,
                  canCreateProject: true
              };
          }
          return null;
      }

      const usernameBytes = Array.from(new TextEncoder().encode(username));

      const txb = new TransactionBlock();
      txb.moveCall({
        target: `${OLAC_PACKAGE_ID}::olac_user_portal::view_portal_stats`,
        arguments: [txb.object(USER_REGISTRY_ID!), txb.pure(usernameBytes)],
      });

      const res = await client.devInspectTransactionBlock({
        transactionBlock: txb,
        sender: "0x0000000000000000000000000000000000000000000000000000000000000000",
      });

      // Parsing logic would go here. For now, fallback to mocks if call succeeds but parsing is TODO
      // or if call fails.
      
      // Mock return for now even with env vars to ensure UI works until contract deployed
      if (username === "user") {
          return {
              username: "user",
              displayName: "Standart Kullanıcı",
              plan: "FREE",
              maxProjects: 5,
              usedProjects: 0,
              canCreateProject: true
          };
      } else if (username === "superuser") {
           return {
              username: "superuser",
              displayName: "Enterprise Kullanıcı",
              plan: "ENTERPRISE",
              maxProjects: 9999,
              usedProjects: 0,
              canCreateProject: true
          };
      } else if (username === "prouser") {
           return {
              username: "prouser",
              displayName: "Pro Kullanıcı",
              plan: "PRO",
              maxProjects: 20,
              usedProjects: 0,
              canCreateProject: true
          };
      }

      return null;
  } catch (e) {
      console.warn("Error fetching user stats, falling back to mocks for " + username);
       if (username === "user") {
          return {
              username: "user",
              displayName: "Standart Kullanıcı",
              plan: "FREE",
              maxProjects: 5,
              usedProjects: 0,
              canCreateProject: true
          };
      } else if (username === "superuser") {
           return {
              username: "superuser",
              displayName: "Enterprise Kullanıcı",
              plan: "ENTERPRISE",
              maxProjects: 9999,
              usedProjects: 0,
              canCreateProject: true
          };
      } else if (username === "prouser") {
           return {
              username: "prouser",
              displayName: "Pro Kullanıcı",
              plan: "PRO",
              maxProjects: 20,
              usedProjects: 0,
              canCreateProject: true
          };
      }
      return null;
  }
}

export async function fetchUserPortalOverview(username: string): Promise<OverviewResponse | null> {
    const stats = await fetchUserPortalStats(username);
    if (!stats) return null;

    const isFree = stats.plan === "FREE";

    return {
        address: "0x" + Array.from(new TextEncoder().encode(username)).map(b => b.toString(16).padStart(2, '0')).join('').padEnd(64, '0').substring(0, 64),
        plan: stats.plan,
        projects: {
            active: stats.usedProjects,
            limit: stats.maxProjects
        },
        smartAccounts: {
            count: isFree ? 0 : 5,
            limit: isFree ? 1 : 10
        },
        guardians: {
            registered: isFree ? 0 : 2,
            pendingRecovery: 0,
            maxPerAccount: 3
        },
        events: isFree ? [
            { id: "1", type: "AccountCreated", account: "0x...a1b2", timestamp: new Date().toISOString() }
        ] : [
            { id: "1", type: "AccountCreated", account: "0x...a1b2", timestamp: new Date().toISOString() },
            { id: "2", type: "GuardianAdded", account: "0x...c3d4", timestamp: new Date().toISOString() }
        ]
    };
}
