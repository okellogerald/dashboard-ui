import { AuthRepository } from "@/lib/tembo-dashboard";
import { getDashboardSession } from "@/lib/auth";
import { getApiBaseUrl } from "@/lib/env";
import type { LoginCredentials, SessionUser } from "@/domains/auth/types";

export async function authenticateUser(credentials: LoginCredentials) {
  return new AuthRepository({ root: getApiBaseUrl() }).login(credentials);
}

export async function getSessionUser(request: Request): Promise<SessionUser | null> {
  const session = await getDashboardSession(request);

  return session?.user ?? null;
}
