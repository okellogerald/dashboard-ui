import type {
  ACTION_SETTLEMENT_STATUS,
  CREATE_SETTLEMENT_STATUS,
  Settlement,
} from "@temboplus/tembo-dashboard";
import { SETTLEMENT_STATUS } from "@temboplus/tembo-dashboard";

export type SettlementJson = ReturnType<Settlement["toJSON"]>;

/** Wire shape of POST /api/settlements. */
export type CreateSettlementResponse = {
  status: CREATE_SETTLEMENT_STATUS;
  settlement?: SettlementJson;
};

/** Wire shape of POST /api/settlements/[id]/action. */
export type ActionSettlementResponse = {
  status: ACTION_SETTLEMENT_STATUS;
  settlement?: SettlementJson;
};

/** Result of a create/action mutation with the settlement revived into a model. */
export type CreateSettlementResult = {
  status: CREATE_SETTLEMENT_STATUS;
  settlement?: Settlement;
};

export type ActionSettlementResult = {
  status: ACTION_SETTLEMENT_STATUS;
  settlement?: Settlement;
};

/** UI filter for the settlements list. */
export type SettlementStatusFilter = SETTLEMENT_STATUS | "ALL";

export const SETTLEMENT_STATUS_FILTERS: { label: string; value: SettlementStatusFilter }[] = [
  { label: "All", value: "ALL" },
  { label: "Pending", value: SETTLEMENT_STATUS.PENDING },
  { label: "Approved", value: SETTLEMENT_STATUS.APPROVED },
  { label: "Rejected", value: SETTLEMENT_STATUS.REJECTED },
];
