"use client";

import { Info, Plus } from "lucide-react";
import { PageTopbar } from "@/shared/components/page-topbar";
import { Button } from "@/shared/components/ui/button";

export function SettlementsTopbar({
  canInitiate,
  onInitiate,
}: {
  canInitiate: boolean;
  onInitiate: () => void;
}) {
  return (
    <PageTopbar
      actions={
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
      }
      title="Settlements"
      meta="Transfers to your settlement account and their status"
    />
  );
}
