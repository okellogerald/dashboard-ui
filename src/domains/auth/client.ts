import { api } from "@/lib/api";
import { AuthUserModel } from "@/lib/tembo-dashboard";
import type { AuthUser } from "@/lib/tembo-dashboard";
import type {
  LoginCredentials,
  LoginResponse,
  LogoutResponse,
  SessionResponse,
  SessionUser,
} from "@/domains/auth/types";

function reviveSessionUser(user: SessionUser): AuthUser {
  return AuthUserModel.fromJson({
    identity: user.email,
    name: user.name,
  });
}

export async function fetchSession() {
  const response = await api.get<SessionResponse>("/api/auth/session");

  return reviveSessionUser(response.user);
}

export async function login(credentials: LoginCredentials) {
  const response = await api.post<LoginResponse>("/api/auth/login", credentials);

  return reviveSessionUser(response.user);
}

export async function logout() {
  return api.post<LogoutResponse>("/api/auth/logout", {});
}
