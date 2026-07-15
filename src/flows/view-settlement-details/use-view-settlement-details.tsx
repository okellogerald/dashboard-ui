"use client";

import type { Settlement } from "@temboplus/tembo-dashboard";
import * as React from "react";
import { FlowLoader } from "@/flows/_shared/flow-loader";
import { Sheet, SheetContent } from "@/shared/components/ui/sheet";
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
 * Mounts the settlement-details sheet once for the global imperative
 * controller. This is a task-flow surface: it only closes through its
 * explicit close/action controls, never on an outside click or Esc.
 */
export function ViewSettlementDetailsHost() {
  const state = viewSettlementDetailsDialog.useState();

  return (
    <Sheet
      dismissible={false}
      onOpenChange={(open) => {
        if (!open) viewSettlementDetailsDialog.dismiss();
      }}
      open={state.open}
    >
      <SheetContent side="right">
        <React.Suspense fallback={<FlowLoader />}>
          {state.params ? (
            <ViewSettlementDetailsLayout
              key={state.key}
              onClose={viewSettlementDetailsDialog.dismiss}
              settlement={state.params.settlement}
            />
          ) : null}
        </React.Suspense>
      </SheetContent>
    </Sheet>
  );
}

/** Exposes the complete launch API for the view-settlement-details flow. */
export function useViewSettlementDetails(): ViewSettlementDetailsController {
  return controller;
}
