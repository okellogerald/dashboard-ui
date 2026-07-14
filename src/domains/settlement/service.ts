import type {
  CreateSettlementInput,
  SETTLEMENT_ACTION,
  SettlementFilters,
} from "@temboplus/tembo-dashboard";
import { SettlementRepository } from "@temboplus/tembo-dashboard";
import { getApiBaseUrl } from "@/shared/lib/env";

const repo = (token: string) => new SettlementRepository({ root: getApiBaseUrl(), token });

export const SettlementService = {
  async fetchSettlements(token: string, filters?: SettlementFilters) {
    return repo(token).getSettlements(filters);
  },

  async fetchSettlement(token: string, id: string) {
    return repo(token).getSettlement(id);
  },

  async createSettlement(token: string, input: CreateSettlementInput) {
    return repo(token).createSettlement(input);
  },

  async actionSettlement(token: string, id: string, action: SETTLEMENT_ACTION) {
    return repo(token).actionSettlement(id, action);
  },
};
