"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { submitTransfer } from "@/domains/transfer/client";
import { walletQueryKeys } from "@/domains/wallet/queries";

export const TransferMutations = {
  useTransfer() {
    const queryClient = useQueryClient();

    return useMutation({
      mutationFn: submitTransfer,
      async onSuccess() {
        await queryClient.invalidateQueries({ queryKey: walletQueryKeys.all });
      },
    });
  },
};
