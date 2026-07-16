import type { Metadata } from "next";

import { WalletDetailView } from "@/views/wallet-detail";

export const metadata: Metadata = {
  title: "Balances — Transactions",
};

export default async function WalletDetailPage({
  params,
}: {
  params: Promise<{ accountNo: string }>;
}) {
  const { accountNo } = await params;

  return <WalletDetailView accountNo={accountNo} />;
}
