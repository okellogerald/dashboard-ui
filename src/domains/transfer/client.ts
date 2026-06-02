import type { TransferRequest, TransferResponse } from "@/domains/transfer/types";
import { api } from "@/shared/lib/api";

export const TransferClient = {
  async submitTransfer(payload: TransferRequest): Promise<TransferResponse> {
    return api.post<TransferResponse>("/api/transfer", payload);
  },
};
