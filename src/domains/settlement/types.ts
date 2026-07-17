import type {
  ACTION_SETTLEMENT_STATUS,
  CREATE_SETTLEMENT_STATUS,
  Settlement,
} from "@temboplus/tembo-dashboard";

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

/**
 * Currencies eligible for settlement. Settlement bank accounts are
 * local-currency accounts (e.g. TZS in Tanzania, KES in Kenya) and the
 * source wallet must match the bank account's currency. The API does not
 * yet expose the bank account currency on `vendor/me`, so the UI offers
 * wallets in any supported settlement currency and relies on the API to
 * reject mismatches.
 */
export const SETTLEMENT_CURRENCIES: readonly string[] = ["TZS", "KES"];
