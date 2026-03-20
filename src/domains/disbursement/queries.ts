"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

import * as DisbursementClient from "@/domains/disbursement/client";
import { UnauthorizedError } from "@/lib/api";
import type { PayoutQuery } from "@/lib/tembo-dashboard";

export const disbursementQueryKeys = {
  all: ["disbursements"] as const,
  detail: (disbursementId: string) =>
    [...disbursementQueryKeys.all, "detail", disbursementId] as const,
  list: (queryString: string) =>
    [...disbursementQueryKeys.all, "list", queryString] as const,
  stats: () => [...disbursementQueryKeys.all, "stats"] as const,
};

export const DisbursementQueries = {
  useFetchDisbursements(
    query: PayoutQuery | null,
    options?: { enabled?: boolean },
  ) {
    return useQuery({
      enabled: Boolean(query) && options?.enabled !== false,
      queryFn: () => DisbursementClient.fetchDisbursements(query!),
      queryKey: query
        ? disbursementQueryKeys.list(query.toQueryString())
        : [...disbursementQueryKeys.all, "list", "idle"] as const,
    });
  },

  useFetchDisbursement(
    disbursementId: string | null,
    options?: { enabled?: boolean },
  ) {
    return useQuery({
      enabled: Boolean(disbursementId) && options?.enabled !== false,
      queryFn: () => DisbursementClient.fetchDisbursement(disbursementId!),
      queryKey: disbursementId
        ? disbursementQueryKeys.detail(disbursementId)
        : [...disbursementQueryKeys.all, "detail", "idle"] as const,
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
      mutationFn: (query: PayoutQuery) =>
        DisbursementClient.downloadDisbursementHistory(query),
      onError: (error) => {
        if (error instanceof UnauthorizedError) {
          return;
        }

        toast.error(error.message || "Disbursement history download failed.");
      },
    });
  },
};
