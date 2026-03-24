import { getApiBaseUrl } from "@/lib/env";
import { PayoutRepository } from "@/lib/tembo-dashboard";
import type { PayoutQuery } from "@/lib/tembo-dashboard";

const repo = (token: string) =>
  new PayoutRepository({ root: getApiBaseUrl(), token });

export const DisbursementService = {
  async fetchDisbursements(
    token: string,
    query?: PayoutQuery | URLSearchParams,
  ) {
    return repo(token).getPayouts(query);
  },

  async fetchDisbursementStats(token: string) {
    return repo(token).getPayoutStats();
  },
};
