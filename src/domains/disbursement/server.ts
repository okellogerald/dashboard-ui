import { PayoutRepository } from "@/lib/tembo-dashboard";
import { getApiBaseUrl } from "@/lib/env";
import type { PayoutQuery } from "@/lib/tembo-dashboard";

function createDisbursementRepository(token: string) {
  return new PayoutRepository({
    root: getApiBaseUrl(),
    token,
  });
}

export async function fetchDisbursements(
  token: string,
  query?: PayoutQuery | URLSearchParams,
) {
  return createDisbursementRepository(token).getPayouts(query);
}

export async function fetchDisbursement(token: string, disbursementId: string) {
  return createDisbursementRepository(token).getPayout(disbursementId);
}

export async function fetchDisbursementStats(token: string) {
  return createDisbursementRepository(token).getPayoutStats();
}
