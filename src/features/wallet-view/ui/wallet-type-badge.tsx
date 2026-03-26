import { Badge } from "@/components/ui/badge";
import { resolveWalletKind } from "@/features/wallet-view/presenters";
import type { Wallet } from "@/lib/tembo-dashboard";

const TYPE_LABEL: Record<string, string> = {
  collection: "Collection",
  disbursement: "Disbursement",
};

type WalletTypeBadgeProps = {
  wallet: Wallet;
};

export function WalletTypeBadge({ wallet }: WalletTypeBadgeProps) {
  const kind = resolveWalletKind(wallet);
  const label = kind ? TYPE_LABEL[kind] : wallet.type;

  return <Badge variant="secondary">{label}</Badge>;
}
