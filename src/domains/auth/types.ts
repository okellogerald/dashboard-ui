import { z } from "zod";

import type { User as AuthUser } from "@temboplus/tembo-dashboard";

export const loginSchema = z.object({
  email: z.string()
    .trim()
    .email("Enter a valid email address.")
    .min(1, "Email is required."),
  password: z.string().min(1, "Password is required."),
});

export const resetPasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required."),
    newPassword: z
      .string()
      .min(1, "New password is required.")
      .min(8, "New password must be at least 8 characters."),
    confirmPassword: z
      .string()
      .min(1, "Confirm your new password.")
      .min(8, "Confirm password must be at least 8 characters."),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    message: "New passwords do not match.",
    path: ["confirmPassword"],
  });

export type LoginCredentials = z.infer<typeof loginSchema>;
export type ResetPasswordCredentials = z.infer<typeof resetPasswordSchema>;
export type SessionUser = Pick<AuthUser, "email" | "name">;

export type LoginResponse = {
  user: SessionUser;
};

export type LogoutResponse = {
  success: boolean;
};

export type ResetPasswordResponse = {
  success: boolean;
};

export type SessionResponse = {
  user: SessionUser;
};
