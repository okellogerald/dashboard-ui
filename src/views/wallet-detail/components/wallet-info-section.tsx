import type { Wallet } from "@temboplus/tembo-dashboard";
import { ArrowLeftRight, Download, EllipsisVertical, Info } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { buttonVariants } from "@/shared/components/ui/button-variants";
import { CardHeader, CardTitle } from "@/shared/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { WalletTypeBadge } from "@/shared/components/wallet-type-badge";
import { cn } from "@/shared/lib/utils";

type WalletInfoSectionProps = {
  onChangeWallet: () => void;
  onDownloadStatement: () => void;
  onViewInfo: () => void;
  selectedWallet: Wallet | null;
  walletsCount: number;
};

export function WalletInfoSection({
  onChangeWallet,
  onDownloadStatement,
  onViewInfo,
  selectedWallet,
  walletsCount,
}: WalletInfoSectionProps) {
  return (
    <CardHeader>
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <CardTitle className="text-lg">{selectedWallet?.accountName ?? "Wallet"}</CardTitle>
            {selectedWallet ? <WalletTypeBadge wallet={selectedWallet} /> : null}
          </div>
          <div className="mt-1">
            <p className="text-xs text-muted-foreground">Available Balance</p>
            <p className="text-sm font-medium text-foreground">
              {selectedWallet ? selectedWallet.balance.label : "—"}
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
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </CardHeader>
  );
}
