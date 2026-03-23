"use client";

import { useQuery } from "@tanstack/react-query";

import { WalletClient } from "@/domains/wallet/client";
import type { WalletStatementRange } from "@/domains/wallet/types";

export const walletQueryKeys = {
  all: ["wallets"] as const,
  balance: (walletId: string) =>
    [...walletQueryKeys.all, "balance", walletId] as const,
  detail: (walletId: string) =>
    [...walletQueryKeys.all, "detail", walletId] as const,
  list: () => [...walletQueryKeys.all, "list"] as const,
  statement: (walletId: string, range: WalletStatementRange) =>
    [
      ...walletQueryKeys.all,
      "statement",
      walletId,
      range.startDate,
      range.endDate,
    ] as const,
};

export const WalletQueries = {
  useFetchAllWallets() {
    return useQuery({
      queryFn: WalletClient.fetchAllWallets,
      queryKey: walletQueryKeys.list(),
      staleTime: 0,
    });
  },

  useFetchWalletInfo(walletId: string | null, options?: { enabled?: boolean }) {
    return useQuery({
      enabled: Boolean(walletId) && options?.enabled !== false,
      queryFn: () => WalletClient.fetchWalletInfo(walletId!),
      queryKey: walletId
        ? walletQueryKeys.detail(walletId)
        : [...walletQueryKeys.all, "detail", "idle"] as const,
      staleTime: 0,
    });
  },

  useFetchWalletBalance(
    walletId: string | null,
    options?: { enabled?: boolean },
  ) {
    return useQuery({
      enabled: Boolean(walletId) && options?.enabled !== false,
      queryFn: () => WalletClient.fetchWalletBalance(walletId!),
      queryKey: walletId
        ? walletQueryKeys.balance(walletId)
        : [...walletQueryKeys.all, "balance", "idle"] as const,
      staleTime: 0,
    });
  },

  useFetchWalletStatement(
    walletId: string | null,
    range: WalletStatementRange | null,
    options?: { enabled?: boolean },
  ) {
    return useQuery({
      enabled: Boolean(walletId && range) && options?.enabled !== false,
      queryFn: () => WalletClient.fetchWalletStatement(walletId!, range!),
      queryKey:
        walletId && range
          ? walletQueryKeys.statement(walletId, range)
          : [...walletQueryKeys.all, "statement", "idle"] as const,
      staleTime: 0,
    });
  },
};
