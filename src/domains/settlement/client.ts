import type {
  CreateSettlementInput,
  SETTLEMENT_ACTION,
  SETTLEMENT_STATUS,
} from "@temboplus/tembo-dashboard";
import { Settlement as SettlementModel } from "@temboplus/tembo-dashboard";
import type {
  ActionSettlementResponse,
  ActionSettlementResult,
  CreateSettlementResponse,
  CreateSettlementResult,
  SettlementJson,
} from "@/domains/settlement/types";
import { api } from "@/shared/lib/api";

export type SettlementListFilters = {
  status?: SETTLEMENT_STATUS;
};

function reviveSettlement(settlement: SettlementJson) {
  const model = SettlementModel.from(settlement);

  if (!model) {
    throw new Error("Invalid settlement data received.");
  }

  return model;
}

export const SettlementClient = {
  async fetchSettlements(filters?: SettlementListFilters) {
    const params = new URLSearchParams();

    if (filters?.status) {
      params.set("status", filters.status);
    }

    const queryString = params.toString();
    const response = await api.get<SettlementJson[]>(
      queryString ? `/api/settlements?${queryString}` : "/api/settlements",
    );

    return SettlementModel.createMany(response);
  },

  async fetchSettlement(id: string) {
    const response = await api.get<SettlementJson>(`/api/settlements/${encodeURIComponent(id)}`);

    return reviveSettlement(response);
  },

  async createSettlement(input: CreateSettlementInput): Promise<CreateSettlementResult> {
    const response = await api.post<CreateSettlementResponse>("/api/settlements", input);

    return {
      status: response.status,
      settlement: response.settlement ? reviveSettlement(response.settlement) : undefined,
    };
  },

  async actionSettlement(id: string, action: SETTLEMENT_ACTION): Promise<ActionSettlementResult> {
    const response = await api.post<ActionSettlementResponse>(
      `/api/settlements/${encodeURIComponent(id)}/action`,
      { status: action },
    );

    return {
      status: response.status,
      settlement: response.settlement ? reviveSettlement(response.settlement) : undefined,
    };
  },
};
