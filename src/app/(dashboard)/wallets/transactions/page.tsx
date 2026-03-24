import type { Metadata } from "next";

import { WalletTransactionsView } from "@/features/wallet-view/ui/wallet-view";

export const metadata: Metadata = {
  title: "Wallets — Transactions",
};

export default function WalletTransactionsPage() {
  return <WalletTransactionsView />;
}
