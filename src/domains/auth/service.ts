import { getDashboardSession } from "@/domains/auth/session";
import { getApiBaseUrl } from "@/shared/lib/env";
import { AuthRepository } from "@temboplus/tembo-dashboard";
import type {
  LoginCredentials,
  ResetPasswordCredentials,
  SessionUser,
} from "@/domains/auth/types";

const repo = ({ token }: { token?: string }) =>
  new AuthRepository({ root: getApiBaseUrl(), token });

export class AuthEndpointUnavailableError extends Error {
  constructor(message = "Password reset endpoint is not available yet.") {
    super(message);
    this.name = "AuthEndpointUnavailableError";
  }
}

export const AuthService = {
  async authenticateUser(credentials: LoginCredentials) {
    return repo({}).login(credentials);
  },

  async resetPassword(token: string, credentials: ResetPasswordCredentials) {
    return repo({ token }).updatePassword({
      currentPassword: credentials.currentPassword,
      newPassword: credentials.newPassword,
    });
  },

  async getSessionUser(request: Request): Promise<SessionUser | null> {
    const session = await getDashboardSession(request);

    return session?.user ?? null;
  },
};
