import { getDataApiBaseUrl, getDataApiHeaders } from "@/lib/env";
import type { TransferRequest, TransferResponse } from "@/domains/transfer/types";

export const TransferService = {
  async executeTransfer(
    token: string,
    payload: TransferRequest,
  ): Promise<TransferResponse> {
    const baseUrl = getDataApiBaseUrl();
    const dataHeaders = getDataApiHeaders();

    const response = await fetch(`${baseUrl}/transaction/transfer-local`, {
      body: JSON.stringify(payload),
      headers: {
        ...dataHeaders,
        "Content-Type": "application/json",
        "x-request-id": crypto.randomUUID(),
        token,
      },
      method: "POST",
    });

    const body = await response.json();

    if (!response.ok) {
      const reason = body?.reason ?? "UNKNOWN_ERROR";
      const message =
        body?.message ??
        body?.details?.from ??
        body?.details?.to ??
        body?.details?.amount ??
        `Transfer failed (${reason})`;

      throw new Error(message);
    }

    return body as TransferResponse;
  },
};
