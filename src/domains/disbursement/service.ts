import { getApiBaseUrl } from "@/shared/lib/env";
import { PayoutRepository } from "@temboplus/tembo-dashboard";
import type { PayoutQuery } from "@temboplus/tembo-dashboard";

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
