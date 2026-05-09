import type { Wallet } from "@temboplus/tembo-dashboard";

export type WalletStatusCategory = "success" | "pending" | "failed";
export type WalletViewStatus = "Any Status" | string;
export type WalletViewDirection = "all" | "credit" | "debit";
export type DateFilterMode = "on" | "between" | "before" | "after";

export type WalletViewFilters = {
  dateFilterMode: DateFilterMode;
  channel: string;
  direction: WalletViewDirection;
  endDate: string | null;
  id: string;
  msisdn: string;
  page: number;
  pageSize: number;
  reference: string;
  startDate: string | null;
  status: WalletViewStatus;
};

export type WalletActivityRow = {
  amount: number;
  channel: string;
  currency: string;
  direction: "credit" | "debit";
  id: string;
  kind: WalletKind;
  msisdn: string;
  narration: string;
  reference: string;
  status: string;
  statusCategory: WalletStatusCategory;
  systemDate: string;
  transactionDate: string;
};

export type WalletActivityResult = {
  matchingCount: number;
  page: number;
  pageSize: number;
  rows: WalletActivityRow[];
  totalPages: number;
};

export type WalletKind = "collection" | "disbursement";

export type WalletViewModel = {
  country: string;
  flag: string;
  kind: WalletKind;
  typeLabel: string;
  wallet: Wallet;
};
