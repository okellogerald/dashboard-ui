import {
  ArrowLeftRight,
  Bookmark,
  Download,
  EllipsisVertical,
  Info,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button-variants";
import {
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { WalletTypeBadge } from "@/features/wallet-view/ui/wallet-type-badge";
import { formatCurrency } from "@/lib/formatters";
import type { Wallet } from "@/lib/tembo-dashboard";
import { cn } from "@/lib/utils";

type WalletInfoSectionProps = {
  defaultWalletId: string | null;
  onChangeWallet: () => void;
  onDownloadStatement: () => void;
  onSetDefaultWallet: () => void;
  onViewInfo: () => void;
  selectedWallet: Wallet | null;
  walletsCount: number;
};

export function WalletInfoSection({
  defaultWalletId,
  onChangeWallet,
  onDownloadStatement,
  onSetDefaultWallet,
  onViewInfo,
  selectedWallet,
  walletsCount,
}: WalletInfoSectionProps) {
  const canSetDefault = Boolean(
    selectedWallet && selectedWallet.id !== defaultWalletId,
  );

  return (
    <CardHeader>
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <CardTitle className="text-lg">
              {selectedWallet?.accountName ?? "Wallet"}
            </CardTitle>
            {selectedWallet ? (
              <WalletTypeBadge wallet={selectedWallet} />
            ) : null}
            {selectedWallet?.id === defaultWalletId ? (
              <Bookmark className="size-4 fill-primary text-primary" />
            ) : null}
          </div>
          <div className="mt-1">
            <p className="text-xs text-muted-foreground">Available Balance</p>
            <p className="text-sm font-medium text-foreground">
              {selectedWallet
                ? formatCurrency(
                    selectedWallet.balance.numericValue,
                    selectedWallet.currency,
                  )
                : "—"}
            </p>
          </div>
        </div>

        <div className="flex items-center">
          {walletsCount > 1 ? (
            <Button
              className="rounded-r-none border-r-0"
              onClick={onChangeWallet}
              size="sm"
              variant="outline"
            >
              <ArrowLeftRight className="size-4" />
              Change Wallet
            </Button>
          ) : null}
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label="Wallet actions"
              className={cn(
                buttonVariants({ size: "sm", variant: "outline" }),
                walletsCount > 1 ? "rounded-l-none px-2" : "px-2",
              )}
            >
              <EllipsisVertical className="size-4 text-muted-foreground" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={onViewInfo}>
                <Info className="size-4" />
                View Info
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onDownloadStatement}>
                <Download className="size-4" />
                Download Statement
              </DropdownMenuItem>
              {canSetDefault ? (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={onSetDefaultWallet}>
                    <Bookmark className="size-4" />
                    Set as Default
                  </DropdownMenuItem>
                </>
              ) : null}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </CardHeader>
  );
}
