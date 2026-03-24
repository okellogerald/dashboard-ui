import { getDashboardSession } from "@/lib/auth";
import { getApiBaseUrl } from "@/lib/env";
import { AuthRepository } from "@/lib/tembo-dashboard";
import type { LoginCredentials, SessionUser } from "@/domains/auth/types";

const repo = () => new AuthRepository({ root: getApiBaseUrl() });

export const AuthService = {
  async authenticateUser(credentials: LoginCredentials) {
    return repo().login(credentials);
  },

  async getSessionUser(request: Request): Promise<SessionUser | null> {
    const session = await getDashboardSession(request);

    return session?.user ?? null;
  },
};
