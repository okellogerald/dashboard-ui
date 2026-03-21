import { createPayoutRepository } from "@/lib/tembo-dashboard-server";
import type { PayoutQuery } from "@/lib/tembo-dashboard";

export async function fetchDisbursements(
  token: string,
  query?: PayoutQuery | URLSearchParams,
) {
  return createPayoutRepository(token).getPayouts(query);
}

export async function fetchDisbursement(token: string, disbursementId: string) {
  return createPayoutRepository(token).getPayout(disbursementId);
}

export async function fetchDisbursementStats(token: string) {
  return createPayoutRepository(token).getPayoutStats();
}
