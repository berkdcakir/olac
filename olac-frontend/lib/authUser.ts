import { fetchUserPortalStats, UserPortalStats, UserPlanCode } from "./olacUserClient";

// Backend URL
const API_BASE_URL = "http://localhost:4000";

export type UserSession = {
  username: string;
  role: "USER" | "SUPERUSER";
  plan: UserPlanCode;
  stats: UserPortalStats;
};

export async function loginUser(
  username: string,
  password: string
): Promise<UserSession> {
  // Şifre kontrolü frontende, MVP
  if (username === "user" && password !== "12345") {
    throw new Error("Kullanıcı adı veya şifre hatalı");
  }
  if (username === "superuser" && password !== "12345") {
    throw new Error("Kullanıcı adı veya şifre hatalı");
  }
  if (username === "prouser" && password !== "12345") {
    throw new Error("Kullanıcı adı veya şifre hatalı");
  }
  if (username !== "user" && username !== "superuser" && username !== "prouser") {
    throw new Error("Bilinmeyen kullanıcı");
  }

  // 1. Mock contract stats'ı çek
  const stats = await fetchUserPortalStats(username);
  if (!stats) {
    throw new Error("Kontratta kullanıcı profili bulunamadı");
  }

  // 2. Backend'den güncel planı çek (Admin güncellemiş olabilir)
  let currentPlan = stats.plan;
  try {
      const res = await fetch(`${API_BASE_URL}/api/users/${username}/plan`);
      if (res.ok) {
          const data = await res.json();
          // Backend'den gelen planı kullan
          // Not: Backend "pro" | "free" | "enterprise" döner, UserPlanCode ile uyumlu
          currentPlan = (data.plan as UserPlanCode).toUpperCase() as UserPlanCode;
      }
  } catch (e) {
      console.warn("Backend plan fetch failed, using mock default", e);
  }

  const role = username === "superuser" ? "SUPERUSER" : "USER";

  return {
    username,
    role,
    plan: currentPlan,
    stats: {
        ...stats,
        plan: currentPlan // Stats objesini de güncelle
    },
  };
}
