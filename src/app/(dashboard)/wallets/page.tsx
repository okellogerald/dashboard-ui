import type { Metadata } from "next";

import { WalletView } from "@/features/wallet-view/ui/wallet-view";

export const metadata: Metadata = {
  title: "Wallets",
};

export default function WalletsPage() {
  return <WalletView />;
}
