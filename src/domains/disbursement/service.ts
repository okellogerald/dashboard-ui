import { getApiBaseUrl } from "@/lib/env";
import { PayoutRepository } from "@/lib/tembo-dashboard";
import type { PayoutQuery } from "@/lib/tembo-dashboard";

export const DisbursementService = {
  async fetchDisbursements(
    token: string,
    query?: PayoutQuery | URLSearchParams,
  ) {
    return new PayoutRepository({ root: getApiBaseUrl(), token }).getPayouts(query);
  },

  async fetchDisbursementStats(token: string) {
    return new PayoutRepository({ root: getApiBaseUrl(), token }).getPayoutStats();
  },
};
