"use client";

import * as React from "react";
import type { CollectionHistoryRow } from "@/domains/collection/history";
import { FlowLoader } from "@/flows/_shared/flow-loader";
import { Sheet, SheetContent } from "@/shared/components/ui/sheet";
import { createImperativeDialog } from "@/shared/lib/imperative-dialog";

const ViewCollectionDetailsLayout = React.lazy(() =>
  import("./layout").then((module) => ({ default: module.ViewCollectionDetailsLayout })),
);

export type ViewCollectionDetailsStartOptions = {
  transaction: CollectionHistoryRow;
  walletCurrency: string | null;
};

export type ViewCollectionDetailsController = {
  /** Resolves when the sheet closes. View-only flow — there is no result. */
  start: (opts: ViewCollectionDetailsStartOptions) => Promise<void>;
};

const viewCollectionDetailsDialog = createImperativeDialog<ViewCollectionDetailsStartOptions>();

const controller: ViewCollectionDetailsController = {
  start: async (opts) => {
    await viewCollectionDetailsDialog.show(opts);
  },
};

/** Mounts the collection-details sheet once for the global imperative controller. */
export function ViewCollectionDetailsHost() {
  const state = viewCollectionDetailsDialog.useState();

  return (
    <Sheet
      onOpenChange={(open) => {
        if (!open) viewCollectionDetailsDialog.dismiss();
      }}
      open={state.open}
    >
      <SheetContent side="right">
        <React.Suspense fallback={<FlowLoader />}>
          {state.params ? (
            <ViewCollectionDetailsLayout
              key={state.key}
              onClose={viewCollectionDetailsDialog.dismiss}
              transaction={state.params.transaction}
              walletCurrency={state.params.walletCurrency}
            />
          ) : null}
        </React.Suspense>
      </SheetContent>
    </Sheet>
  );
}

/** Exposes the complete launch API for the view-collection-details flow. */
export function useViewCollectionDetails(): ViewCollectionDetailsController {
  return controller;
}
