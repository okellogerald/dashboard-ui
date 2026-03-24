import type { Metadata } from "next";

import { WalletBalancesView } from "@/features/wallet-view/ui/wallet-balances-view";

export const metadata: Metadata = {
  title: "Wallets — Balances",
};

export default function WalletBalancesPage() {
  return <WalletBalancesView />;
}
