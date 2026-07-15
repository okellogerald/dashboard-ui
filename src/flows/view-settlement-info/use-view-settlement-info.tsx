"use client";

import * as React from "react";
import { FlowLoader } from "@/flows/_shared/flow-loader";
import { Drawer, DrawerContent } from "@/shared/components/ui/drawer";
import { createImperativeDialog } from "@/shared/lib/imperative-dialog";

const ViewSettlementInfoLayout = React.lazy(() =>
  import("./layout").then((module) => ({ default: module.ViewSettlementInfoLayout })),
);

export type ViewSettlementInfoController = {
  /** Resolves when the drawer closes. View-only flow — there is no result. */
  start: () => Promise<void>;
};

const viewSettlementInfoDialog = createImperativeDialog();

const controller: ViewSettlementInfoController = {
  start: async () => {
    await viewSettlementInfoDialog.show();
  },
};

/**
 * Mounts the settlement-info drawer once for the global imperative controller.
 * Informational surface — unlike task-flow sheets it dismisses on outside
 * click or Esc as well as its Close button.
 */
export function ViewSettlementInfoHost() {
  const state = viewSettlementInfoDialog.useState();

  return (
    <Drawer
      onOpenChange={(open) => {
        if (!open) viewSettlementInfoDialog.dismiss();
      }}
      open={state.open}
      swipeDirection="right"
    >
      <DrawerContent>
        <React.Suspense fallback={<FlowLoader />}>
          {state.open ? (
            <ViewSettlementInfoLayout key={state.key} onClose={viewSettlementInfoDialog.dismiss} />
          ) : null}
        </React.Suspense>
      </DrawerContent>
    </Drawer>
  );
}

/** Exposes the complete launch API for the view-settlement-info flow. */
export function useViewSettlementInfo(): ViewSettlementInfoController {
  return controller;
}
