import type { Wallet } from "@temboplus/tembo-dashboard";

export type WalletKind = "collection" | "disbursement";

export type WalletStatusCategory = "success" | "pending" | "failed";

export type WalletViewStatus = "Any Status" | string;

export type WalletViewDirection = "all" | "credit" | "debit";

export type DateFilterMode = "on" | "between" | "before" | "after";

export type WalletViewFilters = {
  channel: string;
  dateFilterMode: DateFilterMode;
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

export type BaseWalletActivityRow = {
  amount: number;
  currency: string;
  id: string;
  narration: string;
  status: string;
  statusCategory: WalletStatusCategory;
  systemDate: string;
  transactionDate: string;
};

export type CollectionWalletActivityRow = BaseWalletActivityRow & {
  kind: "collection";
  account: string | null;
  channel: string | null;
  channelReference: string | null;
  paymentReference: string | null;
};

export type DisbursementWalletActivityRow = BaseWalletActivityRow & {
  kind: "disbursement";
  account: string | null;
  channel: string | null;
  channelReference: string | null;
  paymentReference: string | null;
  recipientName: string | null;
};

export type WalletActivityRow =
  | CollectionWalletActivityRow
  | DisbursementWalletActivityRow;

export type WalletActivityResult = {
  kind: WalletKind | null;
  matchingCount: number;
  page: number;
  pageSize: number;
  rows: WalletActivityRow[];
  totalPages: number;
};

export type WalletViewModel = {
  country: string;
  flag: string;
  kind: WalletKind;
  typeLabel: string;
  wallet: Wallet;
};
