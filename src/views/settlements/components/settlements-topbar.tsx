"use client";

import { Info, Plus, RotateCw } from "lucide-react";
import { PageTopbar } from "@/shared/components/page-topbar";
import { Button } from "@/shared/components/ui/button";

export function SettlementsTopbar({
  canInitiate,
  isRefreshing,
  onInitiate,
  onRefresh,
  onShowInfo,
}: {
  canInitiate: boolean;
  isRefreshing: boolean;
  onInitiate: () => void;
  onRefresh: () => void;
  onShowInfo: () => void;
}) {
  return (
    <PageTopbar
      actions={
        <>
          <Button
            aria-label="Refresh settlements"
            disabled={isRefreshing}
            onClick={onRefresh}
            size="sm"
            title="Refresh settlements"
            variant="outline"
          >
            <RotateCw className={isRefreshing ? "size-4 animate-spin" : "size-4"} />
          </Button>
          <Button
            disabled={!canInitiate}
            onClick={onInitiate}
            size="sm"
            title={
              canInitiate
                ? "Initiate a new settlement"
                : "Your role does not permit initiating settlements"
            }
            variant="default"
          >
            <Plus className="size-4" />
            Initiate Settlement
          </Button>
        </>
      }
      title="Settlements"
      titleAccessory={
        <Button
          aria-label="About settlements"
          className="text-muted-foreground hover:text-foreground"
          onClick={onShowInfo}
          size="icon-sm"
          title="About settlements"
          variant="ghost"
        >
          <Info className="size-4" />
        </Button>
      }
    />
  );
}
