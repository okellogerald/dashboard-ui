"use client";

import type { Settlement } from "@temboplus/tembo-dashboard";
import * as React from "react";
import { FlowLoader } from "@/flows/_shared/flow-loader";
import { Drawer, DrawerContent } from "@/shared/components/ui/drawer";
import { createImperativeDialog } from "@/shared/lib/imperative-dialog";

const ViewSettlementDetailsLayout = React.lazy(() =>
  import("./layout").then((module) => ({ default: module.ViewSettlementDetailsLayout })),
);

export type ViewSettlementDetailsStartOptions = {
  settlement: Settlement;
};

export type ViewSettlementDetailsController = {
  /** Resolves when the sheet closes. View-only flow — there is no result. */
  start: (opts: ViewSettlementDetailsStartOptions) => Promise<void>;
};

const viewSettlementDetailsDialog = createImperativeDialog<ViewSettlementDetailsStartOptions>();

const controller: ViewSettlementDetailsController = {
  start: async (opts) => {
    await viewSettlementDetailsDialog.show(opts);
  },
};

/**
 * Mounts the settlement-details drawer once for the global imperative
 * controller. Informational surface — unlike task-flow sheets it dismisses
 * on outside click or Esc as well as its Close button.
 */
export function ViewSettlementDetailsHost() {
  const state = viewSettlementDetailsDialog.useState();

  return (
    <Drawer
      onOpenChange={(open) => {
        if (!open) viewSettlementDetailsDialog.dismiss();
      }}
      open={state.open}
      swipeDirection="right"
    >
      <DrawerContent>
        <React.Suspense fallback={<FlowLoader />}>
          {state.params ? (
            <ViewSettlementDetailsLayout
              key={state.key}
              onClose={viewSettlementDetailsDialog.dismiss}
              settlement={state.params.settlement}
            />
          ) : null}
        </React.Suspense>
      </DrawerContent>
    </Drawer>
  );
}

/** Exposes the complete launch API for the view-settlement-details flow. */
export function useViewSettlementDetails(): ViewSettlementDetailsController {
  return controller;
}
