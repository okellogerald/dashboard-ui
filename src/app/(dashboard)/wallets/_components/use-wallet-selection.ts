import type { Wallet } from "@temboplus/tembo-dashboard";
import * as React from "react";
import { WalletQueries } from "@/domains/wallet/queries";

const EMPTY_WALLETS: Wallet[] = [];

type WalletSelectionContextValue = {
  selectWallet: (walletId: string) => void;
  selectedWallet: Wallet | null;
  wallets: Wallet[];
  walletsQuery: ReturnType<typeof WalletQueries.useFetchAllWallets>;
};

const WalletSelectionContext = React.createContext<WalletSelectionContextValue | null>(null);

function useWalletSelectionState(): WalletSelectionContextValue {
  const walletsQuery = WalletQueries.useFetchAllWallets();
  const wallets = walletsQuery.data ?? EMPTY_WALLETS;

  const [selectedWalletId, setSelectedWalletId] = React.useState<string | null>(null);

  const selectedWallet =
    wallets.find((wallet) => wallet.id === selectedWalletId) ?? wallets[0] ?? null;

  return {
    selectWallet(walletId: string) {
      setSelectedWalletId(walletId);
    },
    selectedWallet,
    wallets,
    walletsQuery,
  };
}

export function WalletSelectionProvider({ children }: { children: React.ReactNode }) {
  const value = useWalletSelectionState();

  return React.createElement(WalletSelectionContext.Provider, { value }, children);
}

export function useWalletSelection() {
  const context = React.useContext(WalletSelectionContext);

  if (!context) {
    throw new Error("useWalletSelection must be used within WalletSelectionProvider.");
  }

  return context;
}
