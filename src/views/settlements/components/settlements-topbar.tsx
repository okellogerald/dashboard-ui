"use client";

import { Info, Plus, RotateCw } from "lucide-react";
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
    <header className="sticky top-0 z-30 bg-card/95 pt-5 backdrop-blur supports-backdrop-filter:backdrop-blur">
      <div className="flex h-14 items-center gap-4 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-1">
          <h1 className="truncate text-lg font-medium text-foreground">Settlements</h1>
          {/* Inline info affordance: opens the informational drawer, unlike
              the button-styled actions on the right which start task flows. */}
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
        </div>

        <div className="ml-auto flex items-center">
          <div className="flex items-center gap-2">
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
          </div>
        </div>
      </div>
    </header>
  );
}
