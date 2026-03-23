"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { TransferClient } from "@/domains/transfer/client";
import { walletQueryKeys } from "@/domains/wallet/queries";

export const TransferMutations = {
  useTransfer() {
    const queryClient = useQueryClient();

    return useMutation({
      mutationFn: TransferClient.submitTransfer,
      async onSuccess() {
        await queryClient.invalidateQueries({ queryKey: walletQueryKeys.all });
      },
    });
  },
};
