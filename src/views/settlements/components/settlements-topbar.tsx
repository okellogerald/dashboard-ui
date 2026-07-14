"use client";

import { Plus } from "lucide-react";
import { Button } from "@/shared/components/ui/button";

export function SettlementsTopbar({
  canInitiate,
  onInitiate,
  pendingCount,
}: {
  canInitiate: boolean;
  onInitiate: () => void;
  pendingCount: number | null;
}) {
  return (
    <header className="sticky top-0 z-30 bg-card/95 pt-5 backdrop-blur supports-backdrop-filter:backdrop-blur">
      <div className="flex h-14 items-center gap-4 px-4 sm:px-6">
        <div className="flex flex-col gap-1.5">
          <div className="flex min-w-0 items-center gap-2">
            <h1 className="truncate text-sm font-semibold text-foreground">Settlements</h1>
          </div>
          <div className="flex gap-1.5">
            <p className="text-xs text-muted-foreground">Pending approval:</p>
            <p className="text-xs font-medium text-foreground">{pendingCount ?? "—"}</p>
          </div>
        </div>

        <div className="ml-auto flex items-center">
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
    </header>
  );
}
