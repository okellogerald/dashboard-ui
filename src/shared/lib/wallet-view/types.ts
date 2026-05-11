import type { Wallet } from "@temboplus/tembo-dashboard";

export type WalletKind = "collection" | "disbursement";

export type WalletViewModel = {
  country: string;
  flag: string;
  kind: WalletKind;
  typeLabel: string;
  wallet: Wallet;
};
