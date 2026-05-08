"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { AuthClient } from "@/domains/auth/client";
import type {
  LoginCredentials,
  ResetPasswordCredentials,
} from "@/domains/auth/types";

export const authQueryKeys = {
  all: ["auth"] as const,
  session: () => [...authQueryKeys.all, "session"] as const,
};

export const AuthQueries = {
  useFetchSession() {
    return useQuery({
      queryFn: AuthClient.fetchSession,
      queryKey: authQueryKeys.session(),
      staleTime: 5 * 60_000,
    });
  },

  useLogin() {
    const queryClient = useQueryClient();

    return useMutation({
      mutationFn: (credentials: LoginCredentials) =>
        AuthClient.login(credentials),
      onError: (error) => {
        toast.error(error.message || "Unable to sign in.");
      },
      onSuccess: (user) => {
        queryClient.setQueryData(authQueryKeys.session(), user);
      },
    });
  },

  useLogout() {
    const queryClient = useQueryClient();

    return useMutation({
      mutationFn: AuthClient.logout,
      onError: (error) => {
        toast.error(error.message || "Unable to sign out.");
      },
      onSuccess: async () => {
        await queryClient.cancelQueries();
        queryClient.clear();
      },
    });
  },

  useResetPassword() {
    const queryClient = useQueryClient();

    return useMutation({
      mutationFn: (credentials: ResetPasswordCredentials) =>
        AuthClient.resetPassword(credentials),
      onError: (error) => {
        toast.error(error.message || "Unable to reset password.");
      },
      onSuccess: async () => {
        toast.success("Password changed. Sign in again to continue.");
        await queryClient.cancelQueries();
        queryClient.clear();
      },
    });
  },
};
