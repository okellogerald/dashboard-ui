import { getApiBaseUrl } from "@/lib/env";
import { WalletRepository } from "@/lib/tembo-dashboard";
import type { TransferRequest } from "@/domains/transfer/types";

export const TransferService = {
  async executeTransfer(token: string, payload: TransferRequest) {
    return new WalletRepository({ root: getApiBaseUrl(), token }).transferLocal(payload);
  },
};
