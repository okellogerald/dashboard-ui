import * as React from "react";

import { WalletQueries } from "@/domains/wallet/queries";
import type { Wallet } from "@temboplus/tembo-dashboard";
import { UserPreferences } from "@/shared/lib/user-preferences";

const EMPTY_WALLETS: Wallet[] = [];

function hasWalletId(wallets: Wallet[], walletId: string | null) {
  return Boolean(walletId && wallets.some((wallet) => wallet.id === walletId));
}

export function useWalletSelection() {
  const walletsQuery = WalletQueries.useFetchAllWallets();
  const wallets = walletsQuery.data ?? EMPTY_WALLETS;

  const [defaultWalletId, setDefaultWalletIdState] = React.useState<string | null>(null);
  const [selectedWalletId, setSelectedWalletId] = React.useState<string | null>(null);

  React.useEffect(() => {
    setDefaultWalletIdState(UserPreferences.getDefaultWalletId());
  }, []);

  React.useEffect(() => {
    if (walletsQuery.isSuccess && defaultWalletId && !hasWalletId(wallets, defaultWalletId)) {
      UserPreferences.setDefaultWalletId(null);
      setDefaultWalletIdState(null);
    }
  }, [defaultWalletId, wallets, walletsQuery.isSuccess]);

  const selectedWallet =
    wallets.find((wallet) => wallet.id === selectedWalletId) ??
    wallets.find((wallet) => wallet.id === defaultWalletId) ??
    wallets[0] ??
    null;

  return {
    defaultWalletId,
    selectWallet(walletId: string) {
      setSelectedWalletId(walletId);
    },
    selectedWallet,
    setDefaultWallet(walletId: string) {
      UserPreferences.setDefaultWalletId(walletId);
      setDefaultWalletIdState(walletId);
    },
    wallets,
    walletsQuery,
  };
}
