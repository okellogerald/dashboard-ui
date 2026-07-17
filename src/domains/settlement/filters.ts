import type { SETTLEMENT_STATUS, Settlement } from "@temboplus/tembo-dashboard";

/**
 * UI filters for the settlements list — source wallet, exact amount, and status.
 * Applied client-side over the full fetched list. Mirrors the SDK's
 * `SettlementQuery` filters (accountNo, amount, status).
 */
export type SettlementFilterState = {
  /** Source wallet accountNo; null = all wallets. */
  accountNo: string | null;
  /** Exact settlement amount as a digit string; "" = any. */
  amount: string;
  status: SETTLEMENT_STATUS | null;
};

export const INITIAL_SETTLEMENT_FILTERS: SettlementFilterState = {
  accountNo: null,
  amount: "",
  status: null,
};

function parseAmount(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }
  const amount = Number(trimmed);
  return Number.isFinite(amount) && amount >= 0 ? amount : null;
}

export function getSettlementActiveFilterCount(filters: SettlementFilterState): number {
  let count = 0;
  if (filters.accountNo) count += 1;
  if (filters.amount.trim()) count += 1;
  if (filters.status) count += 1;
  return count;
}

export function settlementMatchesFilters(
  settlement: Settlement,
  filters: SettlementFilterState,
): boolean {
  if (filters.accountNo && settlement.accountNo !== filters.accountNo) {
    return false;
  }

  if (filters.status && settlement.status !== filters.status) {
    return false;
  }

  const amount = parseAmount(filters.amount);
  if (amount !== null && settlement.amount.numericValue !== amount) {
    return false;
  }

  return true;
}
