"use client";

import type { Wallet } from "@temboplus/tembo-dashboard";
import * as React from "react";
import { FlowLoader } from "@/flows/_shared/flow-loader";
import { Sheet, SheetContent } from "@/shared/components/ui/sheet";
import { createImperativeDialog } from "@/shared/lib/imperative-dialog";

const ViewWalletInfoLayout = React.lazy(() =>
  import("./layout").then((module) => ({ default: module.ViewWalletInfoLayout })),
);

export type ViewWalletInfoStartOptions = {
  wallet: Wallet;
};

export type ViewWalletInfoController = {
  /** Resolves when the sheet closes. View-only flow — there is no result. */
  start: (opts: ViewWalletInfoStartOptions) => Promise<void>;
};

const viewWalletInfoDialog = createImperativeDialog<ViewWalletInfoStartOptions>();

const controller: ViewWalletInfoController = {
  start: async (opts) => {
    await viewWalletInfoDialog.show(opts);
  },
};

/** Mounts the wallet-info sheet once for the global imperative controller. */
export function ViewWalletInfoHost() {
  const state = viewWalletInfoDialog.useState();

  return (
    <Sheet
      onOpenChange={(open) => {
        if (!open) viewWalletInfoDialog.dismiss();
      }}
      open={state.open}
    >
      <SheetContent side="right">
        <React.Suspense fallback={<FlowLoader />}>
          {state.params ? (
            <ViewWalletInfoLayout
              key={state.key}
              onClose={viewWalletInfoDialog.dismiss}
              wallet={state.params.wallet}
            />
          ) : null}
        </React.Suspense>
      </SheetContent>
    </Sheet>
  );
}

/** Exposes the complete launch API for the view-wallet-info flow. */
export function useViewWalletInfo(): ViewWalletInfoController {
  return controller;
}
