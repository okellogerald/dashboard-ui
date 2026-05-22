import * as React from "react";

import { WalletQueries } from "@/domains/wallet/queries";
import type { Wallet } from "@temboplus/tembo-dashboard";
import { UserPreferences } from "@/shared/lib/user-preferences";

const EMPTY_WALLETS: Wallet[] = [];

type WalletSelectionContextValue = {
  defaultWalletId: string | null;
  selectWallet: (walletId: string) => void;
  selectedWallet: Wallet | null;
  setDefaultWallet: (walletId: string | null) => void;
  wallets: Wallet[];
  walletsQuery: ReturnType<typeof WalletQueries.useFetchAllWallets>;
};

const WalletSelectionContext =
  React.createContext<WalletSelectionContextValue | null>(null);

function hasWalletId(wallets: Wallet[], walletId: string | null) {
  return Boolean(walletId && wallets.some((wallet) => wallet.id === walletId));
}

function useWalletSelectionState(): WalletSelectionContextValue {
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
    setDefaultWallet(walletId: string | null) {
      UserPreferences.setDefaultWalletId(walletId);
      setDefaultWalletIdState(walletId);
    },
    wallets,
    walletsQuery,
  };
}

export function WalletSelectionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const value = useWalletSelectionState();

  return React.createElement(WalletSelectionContext.Provider, { value }, children);
}

export function useWalletSelection() {
  const context = React.useContext(WalletSelectionContext);

  if (!context) {
    throw new Error(
      "useWalletSelection must be used within WalletSelectionProvider.",
    );
  }

  return context;
}
