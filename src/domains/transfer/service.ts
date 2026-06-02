import { TransactionRepository } from "@temboplus/tembo-dashboard";
import type { TransferRequest } from "@/domains/transfer/types";
import { getApiBaseUrl } from "@/shared/lib/env";

const repo = (token: string) => new TransactionRepository({ root: getApiBaseUrl(), token });

export const TransferService = {
  async executeTransfer(token: string, payload: TransferRequest) {
    return repo(token).localTransfer(payload);
  },
};
