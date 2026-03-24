import { getApiBaseUrl } from "@/lib/env";
import type { TransferRequest } from "@/domains/transfer/types";
import { TransactionRepository } from "@/lib/tembo-dashboard";

export const TransferService = {
  async executeTransfer(token: string, payload: TransferRequest) {
    return new TransactionRepository({ root: getApiBaseUrl(), token }).localTransfer(payload);
  },
};
