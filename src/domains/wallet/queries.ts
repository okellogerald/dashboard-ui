"use client";

import { useQuery } from "@tanstack/react-query";

import { WalletClient } from "@/domains/wallet/client";
import type { WalletStatementRange } from "@/domains/wallet/types";

export const walletQueryKeys = {
  all: ["wallets"] as const,
  balance: (accountNo: string) =>
    [...walletQueryKeys.all, "balance", accountNo] as const,
  detail: (accountNo: string) =>
    [...walletQueryKeys.all, "detail", accountNo] as const,
  list: () => [...walletQueryKeys.all, "list"] as const,
  statement: (accountNo: string, range: WalletStatementRange) =>
    [
      ...walletQueryKeys.all,
      "statement",
      accountNo,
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

  useFetchWalletInfo(accountNo: string | null, options?: { enabled?: boolean }) {
    return useQuery({
      enabled: Boolean(accountNo) && options?.enabled !== false,
      queryFn: () => WalletClient.fetchWalletInfo(accountNo!),
      queryKey: accountNo
        ? walletQueryKeys.detail(accountNo)
        : [...walletQueryKeys.all, "detail", "idle"] as const,
      staleTime: 0,
    });
  },

  useFetchWalletBalance(
    accountNo: string | null,
    options?: { enabled?: boolean },
  ) {
    return useQuery({
      enabled: Boolean(accountNo) && options?.enabled !== false,
      queryFn: () => WalletClient.fetchWalletBalance(accountNo!),
      queryKey: accountNo
        ? walletQueryKeys.balance(accountNo)
        : [...walletQueryKeys.all, "balance", "idle"] as const,
      staleTime: 0,
    });
  },

  useFetchWalletStatement(
    accountNo: string | null,
    range: WalletStatementRange | null,
    options?: { enabled?: boolean },
  ) {
    return useQuery({
      enabled: Boolean(accountNo && range) && options?.enabled !== false,
      queryFn: () => WalletClient.fetchWalletStatement(accountNo!, range!),
      queryKey:
        accountNo && range
          ? walletQueryKeys.statement(accountNo, range)
          : [...walletQueryKeys.all, "statement", "idle"] as const,
      staleTime: 0,
    });
  },
};
