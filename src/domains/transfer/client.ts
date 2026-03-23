import { api } from "@/lib/api";
import type { TransferRequest, TransferResponse } from "@/domains/transfer/types";

export async function submitTransfer(
  payload: TransferRequest,
): Promise<TransferResponse> {
  return api.post<TransferResponse>("/api/transfer", payload);
}
