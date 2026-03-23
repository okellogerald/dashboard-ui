import { getDashboardSession } from "@/lib/auth";
import { createAuthRepository } from "@/lib/tembo-dashboard-server";
import type { LoginCredentials, SessionUser } from "@/domains/auth/types";

export const AuthService = {
  async authenticateUser(credentials: LoginCredentials) {
    return createAuthRepository().login(credentials);
  },

  async getSessionUser(request: Request): Promise<SessionUser | null> {
    const session = await getDashboardSession(request);

    return session?.user ?? null;
  },
};
