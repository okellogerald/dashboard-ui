import type { User as AuthUser } from "@temboplus/tembo-dashboard";
import { User as AuthUserModel } from "@temboplus/tembo-dashboard";
import type {
  LoginCredentials,
  LoginResponse,
  LogoutResponse,
  ResetPasswordCredentials,
  ResetPasswordResponse,
  SessionResponse,
  SessionUser,
} from "@/domains/auth/types";
import { api } from "@/shared/lib/api";

function reviveSessionUser(user: SessionUser): AuthUser {
  return AuthUserModel.fromJSON({
    identity: user.email,
    name: user.name,
    role: user.role,
  });
}

export const AuthClient = {
  async fetchSession() {
    const response = await api.get<SessionResponse>("/api/auth/session");

    return reviveSessionUser(response.user);
  },

  async login(credentials: LoginCredentials) {
    const response = await api.post<LoginResponse>("/api/auth/login", credentials);

    return reviveSessionUser(response.user);
  },

  async logout() {
    return api.post<LogoutResponse>("/api/auth/logout", {});
  },

  async resetPassword(credentials: ResetPasswordCredentials) {
    return api.post<ResetPasswordResponse>("/api/auth/reset-password", credentials);
  },
};
