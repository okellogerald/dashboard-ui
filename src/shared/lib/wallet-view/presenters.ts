import { Country } from "@temboplus/frontend-core";
import type { Wallet } from "@temboplus/tembo-dashboard";
import type { WalletKind, WalletViewModel } from "@/shared/lib/wallet-view/types";

export function resolveWalletKind(wallet: Wallet): WalletKind {
  const walletType = wallet.type.trim().toLowerCase();

  if (walletType.includes("collection")) {
    return "collection";
  }

  return "disbursement";
}

export function getWalletKind(wallet: Wallet): WalletKind {
  return resolveWalletKind(wallet);
}

export function toWalletViewModel(wallet: Wallet): WalletViewModel {
  const kind = resolveWalletKind(wallet);
  const country = Country.fromCode(wallet.countryCode) ?? Country.fromCode("TZ")!;

  return {
    country,
    flag: wallet.countryCode,
    kind,
    typeLabel: kind === "collection" ? "Collection" : "Disbursement",
    wallet,
  };
}
