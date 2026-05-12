import type { Metadata } from "next";

import { WalletBalancesView } from "@/app/(dashboard)/wallets/_components/wallet-balances-view";

export const metadata: Metadata = {
  title: "Wallets",
};

export default function WalletsPage() {
  return <WalletBalancesView />;
}
