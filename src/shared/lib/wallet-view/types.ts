import type { Country } from "@temboplus/frontend-core";
import type { Wallet } from "@temboplus/tembo-dashboard";

export type WalletKind = "collection" | "disbursement";

export type WalletViewModel = {
  country: Country;
  flag: string;
  kind: WalletKind;
  typeLabel: string;
  wallet: Wallet;
};
