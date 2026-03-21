import { z } from "zod";

import type { AuthUser } from "@/lib/tembo-dashboard";

export const loginSchema = z.object({
  email: z
    .email("Enter a valid email address.")
    .trim()
    .min(1, "Email is required."),
  password: z.string().min(1, "Password is required."),
});

export type LoginCredentials = z.infer<typeof loginSchema>;
export type SessionUser = Pick<AuthUser, "email" | "name">;

export type LoginResponse = {
  user: SessionUser;
};

export type LogoutResponse = {
  success: boolean;
};

export type SessionResponse = {
  user: SessionUser;
};
