import { Download, RotateCw } from "lucide-react";
import type * as React from "react";
import type { WalletHistoryView } from "@/app/(dashboard)/wallets/_components/wallet-history-view";
import { WalletHistoryViewSwitcher } from "@/app/(dashboard)/wallets/_components/wallet-history-view-switcher";
import { Button } from "@/shared/components/ui/button";
import { CardHeader } from "@/shared/components/ui/card";

type WalletHistoryHeaderProps = {
  contextualControls?: React.ReactNode;
  downloadLabel: string;
  isDownloadDisabled?: boolean;
  isRefreshing: boolean;
  onDownload: () => void;
  onRefresh: () => void;
  onViewChange: (view: WalletHistoryView) => void;
  subtitle: string;
  view: WalletHistoryView;
  showDownload?: boolean;
};

export function WalletHistoryHeader({
  contextualControls,
  downloadLabel,
  isDownloadDisabled = false,
  isRefreshing,
  onDownload,
  onRefresh,
  onViewChange,
  subtitle,
  view,
  showDownload = true,
}: WalletHistoryHeaderProps) {
  return (
    <CardHeader className="flex shrink-0 flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <WalletHistoryViewSwitcher onValueChange={onViewChange} value={view} />
        <p className="text-xs text-muted-foreground">{subtitle}</p>
      </div>

      <div className="flex w-full justify-between">
        <div className="flex flex-wrap items-center gap-2">{contextualControls}</div>
        <div className="flex flex-wrap items-center gap-2">
          {showDownload && (
            <Button disabled={isDownloadDisabled} onClick={onDownload} size="sm" variant="outline">
              <Download className="size-4" />
              {downloadLabel}
            </Button>
          )}
          <Button disabled={isRefreshing} onClick={onRefresh} size="sm" variant="outline">
            <RotateCw className={isRefreshing ? "size-4 animate-spin" : "size-4"} />
          </Button>
        </div>
      </div>
    </CardHeader>
  );
}
