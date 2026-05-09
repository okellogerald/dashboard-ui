import { getApiBaseUrl } from "@/shared/lib/env";
import type { TransferRequest } from "@/domains/transfer/types";
import { TransactionRepository } from "@temboplus/tembo-dashboard";

const repo = (token: string) =>
  new TransactionRepository({ root: getApiBaseUrl(), token });

export const TransferService = {
  async executeTransfer(token: string, payload: TransferRequest) {
    return repo(token).localTransfer(payload);
  },
};
