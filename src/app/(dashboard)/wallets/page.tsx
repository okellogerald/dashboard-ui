import type { Metadata } from "next";

import { WalletBalancesView } from "@/views/wallet-balances";

export const metadata: Metadata = {
  title: "Wallets",
};

export default function WalletsPage() {
  return <WalletBalancesView />;
}
