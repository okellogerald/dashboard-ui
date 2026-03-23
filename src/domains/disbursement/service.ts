import { createPayoutRepository } from "@/lib/tembo-dashboard-server";
import type { PayoutQuery } from "@/lib/tembo-dashboard";

export const DisbursementService = {
  async fetchDisbursements(
    token: string,
    query?: PayoutQuery | URLSearchParams,
  ) {
    return createPayoutRepository(token).getPayouts(query);
  },

  async fetchDisbursementStats(token: string) {
    return createPayoutRepository(token).getPayoutStats();
  },
};
