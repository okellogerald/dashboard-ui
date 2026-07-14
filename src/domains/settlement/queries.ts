"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ACTION_SETTLEMENT_STATUS,
  type CreateSettlementInput,
  type SETTLEMENT_ACTION,
} from "@temboplus/tembo-dashboard";

import { SettlementClient, type SettlementListFilters } from "@/domains/settlement/client";
import { walletQueryKeys } from "@/domains/wallet/queries";

export const settlementQueryKeys = {
  all: ["settlements"] as const,
  detail: (id: string) => [...settlementQueryKeys.all, "detail", id] as const,
  list: (filtersKey: string) => [...settlementQueryKeys.all, "list", filtersKey] as const,
};

export const SettlementQueries = {
  useFetchSettlements(filters?: SettlementListFilters, options?: { enabled?: boolean }) {
    return useQuery({
      enabled: options?.enabled !== false,
      queryFn: () => SettlementClient.fetchSettlements(filters),
      queryKey: settlementQueryKeys.list(filters?.status ?? "ALL"),
    });
  },
};

export const SettlementMutations = {
  useCreateSettlement() {
    const queryClient = useQueryClient();

    return useMutation({
      mutationFn: (input: CreateSettlementInput) => SettlementClient.createSettlement(input),
      async onSuccess() {
        await queryClient.invalidateQueries({ queryKey: settlementQueryKeys.all });
      },
    });
  },

  useActionSettlement() {
    const queryClient = useQueryClient();

    return useMutation({
      mutationFn: ({ id, action }: { id: string; action: SETTLEMENT_ACTION }) =>
        SettlementClient.actionSettlement(id, action),
      async onSuccess(result) {
        await queryClient.invalidateQueries({ queryKey: settlementQueryKeys.all });

        // An approved settlement moves funds out of a wallet.
        if (result.status === ACTION_SETTLEMENT_STATUS.SUCCESS) {
          await queryClient.invalidateQueries({ queryKey: walletQueryKeys.all });
        }
      },
    });
  },
};
