import { api } from "@/shared/lib/api";
import type { TransferRequest, TransferResponse } from "@/domains/transfer/types";

export const TransferClient = {
  async submitTransfer(
    payload: TransferRequest,
  ): Promise<TransferResponse> {
    return api.post<TransferResponse>("/api/transfer", payload);
  },
};
