"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

import { DisbursementClient } from "@/domains/disbursement/client";
import { UnauthorizedError } from "@/shared/lib/api";
import type { PayoutQuery } from "@temboplus/tembo-dashboard";

export const disbursementQueryKeys = {
  all: ["disbursements"] as const,
  list: (walletId: string, queryString: string) =>
    [...disbursementQueryKeys.all, "list", walletId, queryString] as const,
  stats: () => [...disbursementQueryKeys.all, "stats"] as const,
};

export const DisbursementQueries = {
  useFetchDisbursements(
    walletId: string | null,
    query: PayoutQuery | null,
    options?: { enabled?: boolean },
  ) {
    return useQuery({
      enabled: Boolean(walletId && query) && options?.enabled !== false,
      queryFn: () => DisbursementClient.fetchDisbursements(query!),
      queryKey:
        walletId && query
          ? disbursementQueryKeys.list(walletId, query.toQueryString())
          : [...disbursementQueryKeys.all, "list", "idle"] as const,
    });
  },

  useFetchDisbursementStats(options?: { enabled?: boolean }) {
    return useQuery({
      enabled: options?.enabled !== false,
      queryFn: DisbursementClient.fetchDisbursementStats,
      queryKey: disbursementQueryKeys.stats(),
      staleTime: 60_000,
    });
  },

  useDownloadHistory() {
    return useMutation({
      mutationFn: ({
        query,
        timezone,
      }: {
        query: PayoutQuery;
        timezone: string;
      }) => DisbursementClient.downloadDisbursementHistory(query, timezone),
      onError: (error) => {
        if (error instanceof UnauthorizedError) {
          return;
        }

        toast.error(error.message || "Disbursement history download failed.");
      },
    });
  },
};
