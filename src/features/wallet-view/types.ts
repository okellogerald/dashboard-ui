import type { Wallet } from "@/lib/tembo-dashboard";

export type WalletViewStatus = "all" | "completed" | "pending" | "failed";
export type WalletViewDirection = "all" | "credit" | "debit";

export type WalletViewFilters = {
  direction: WalletViewDirection;
  endDate: string | null;
  page: number;
  pageSize: number;
  search: string;
  startDate: string | null;
  status: WalletViewStatus;
};

export type WalletActivityRow = {
  amount: number;
  channel: string;
  counterparty: string;
  currency: string;
  description: string;
  direction: "credit" | "debit";
  id: string;
  phoneNumber: string;
  reference: string;
  status: Exclude<WalletViewStatus, "all">;
  timestamp: string;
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
  accountMask: string;
  country: string;
  flag: string;
  kind: WalletKind;
  wallet: Wallet;
};
