"use client";

import * as React from "react";
import type { DisbursementHistoryRow } from "@/domains/disbursement/history";
import { FlowLoader } from "@/flows/_shared/flow-loader";
import { Sheet, SheetContent } from "@/shared/components/ui/sheet";
import { createImperativeDialog } from "@/shared/lib/imperative-dialog";

const ViewDisbursementDetailsLayout = React.lazy(() =>
  import("./layout").then((module) => ({ default: module.ViewDisbursementDetailsLayout })),
);

export type ViewDisbursementDetailsStartOptions = {
  transaction: DisbursementHistoryRow;
  walletCurrency: string | null;
};

export type ViewDisbursementDetailsController = {
  /** Resolves when the sheet closes. View-only flow — there is no result. */
  start: (opts: ViewDisbursementDetailsStartOptions) => Promise<void>;
};

const viewDisbursementDetailsDialog = createImperativeDialog<ViewDisbursementDetailsStartOptions>();

const controller: ViewDisbursementDetailsController = {
  start: async (opts) => {
    await viewDisbursementDetailsDialog.show(opts);
  },
};

/** Mounts the disbursement-details sheet once for the global imperative controller. */
export function ViewDisbursementDetailsHost() {
  const state = viewDisbursementDetailsDialog.useState();

  return (
    <Sheet
      onOpenChange={(open) => {
        if (!open) viewDisbursementDetailsDialog.dismiss();
      }}
      open={state.open}
    >
      <SheetContent side="right">
        <React.Suspense fallback={<FlowLoader />}>
          {state.params ? (
            <ViewDisbursementDetailsLayout
              key={state.key}
              onClose={viewDisbursementDetailsDialog.dismiss}
              transaction={state.params.transaction}
              walletCurrency={state.params.walletCurrency}
            />
          ) : null}
        </React.Suspense>
      </SheetContent>
    </Sheet>
  );
}

/** Exposes the complete launch API for the view-disbursement-details flow. */
export function useViewDisbursementDetails(): ViewDisbursementDetailsController {
  return controller;
}
