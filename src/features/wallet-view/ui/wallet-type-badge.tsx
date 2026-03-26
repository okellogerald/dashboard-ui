import { Badge } from "@/components/ui/badge";
import { resolveWalletKind } from "@/features/wallet-view/presenters";
import type { Wallet } from "@/lib/tembo-dashboard";
import { cn } from "@/lib/utils";

const TYPE_LABEL: Record<string, string> = {
  collection: "Collection",
  disbursement: "Disbursement",
};

const TYPE_STYLES: Record<string, string> = {
  collection: "bg-collection-muted text-collection",
  disbursement: "bg-disbursement-muted text-disbursement",
};

type WalletTypeBadgeProps = {
  wallet: Wallet;
};

export function WalletTypeBadge({ wallet }: WalletTypeBadgeProps) {
  const kind = resolveWalletKind(wallet);
  const label = kind ? TYPE_LABEL[kind] : wallet.type;
  const styles = kind ? TYPE_STYLES[kind] : undefined;

  return (
    <Badge className={cn(styles)} variant="secondary">
      {label}
    </Badge>
  );
}
