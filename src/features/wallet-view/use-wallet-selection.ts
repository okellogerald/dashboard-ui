import * as React from "react";

import { WalletQueries } from "@/domains/wallet/queries";
import type { Wallet } from "@/lib/tembo-dashboard";

const DEFAULT_WALLET_ID_KEY = "temboplus.default-wallet";
const EMPTY_WALLETS: Wallet[] = [];

function readDefaultWalletId(): string | null {
  try {
    return window.localStorage.getItem(DEFAULT_WALLET_ID_KEY);
  } catch {
    return null;
  }
}

function writeDefaultWalletId(walletId: string | null) {
  try {
    if (walletId) {
      window.localStorage.setItem(DEFAULT_WALLET_ID_KEY, walletId);
    } else {
      window.localStorage.removeItem(DEFAULT_WALLET_ID_KEY);
    }
  } catch {
    // localStorage unavailable
  }
}

function hasWalletId(wallets: Wallet[], walletId: string | null) {
  return Boolean(walletId && wallets.some((wallet) => wallet.id === walletId));
}

export function useWalletSelection() {
  const walletsQuery = WalletQueries.useFetchAllWallets();
  const wallets = walletsQuery.data ?? EMPTY_WALLETS;

  const [defaultWalletId, setDefaultWalletIdState] = React.useState<string | null>(null);
  const [selectedWalletId, setSelectedWalletId] = React.useState<string | null>(null);

  React.useEffect(() => {
    setDefaultWalletIdState(readDefaultWalletId());
  }, []);

  React.useEffect(() => {
    if (defaultWalletId && !hasWalletId(wallets, defaultWalletId)) {
      writeDefaultWalletId(null);
      setDefaultWalletIdState(null);
    }
  }, [defaultWalletId, wallets]);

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
      writeDefaultWalletId(walletId);
      setDefaultWalletIdState(walletId);
    },
    wallets,
    walletsQuery,
  };
}
