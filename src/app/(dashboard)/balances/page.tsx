import type { Metadata } from "next";

import { WalletBalancesView } from "@/views/wallet-balances";

export const metadata: Metadata = {
  title: "Balances",
};

export default function BalancesPage() {
  return <WalletBalancesView />;
}
