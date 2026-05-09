import type { Metadata } from "next";

import { WalletTransactionsView } from "@/app/(dashboard)/wallets/_components/wallet-transactions-view";

export const metadata: Metadata = {
  title: "Wallets — Transactions",
};

export default function WalletTransactionsPage() {
  return <WalletTransactionsView />;
}
