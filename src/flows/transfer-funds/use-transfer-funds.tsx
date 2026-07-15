"use client";

import * as React from "react";
import { FlowLoader } from "@/flows/_shared/flow-loader";
import { Sheet, SheetContent } from "@/shared/components/ui/sheet";
import { createImperativeDialog } from "@/shared/lib/imperative-dialog";
import type { TransferFundsResult } from "./layout";

const TransferFundsLayout = React.lazy(() =>
  import("./layout").then((module) => ({ default: module.TransferFundsLayout })),
);

export type TransferFundsStartOptions = {
  /** Pre-selects the source wallet when the sheet opens. */
  fromAccountNo?: string;
};

export type TransferFundsController = {
  /** Resolves with the transfer reference, or `null` when the sheet is dismissed. */
  start: (opts?: TransferFundsStartOptions) => Promise<TransferFundsResult | null>;
};

const transferFundsDialog = createImperativeDialog<
  TransferFundsStartOptions,
  TransferFundsResult
>();

const controller: TransferFundsController = {
  start: (opts = {}) => transferFundsDialog.show(opts),
};

/** Mounts the transfer-funds sheet once for the global imperative controller. */
export function TransferFundsHost() {
  const state = transferFundsDialog.useState();

  return (
    <Sheet
      dismissible={false}
      onOpenChange={(open) => {
        if (!open) transferFundsDialog.dismiss();
      }}
      open={state.open}
    >
      <SheetContent side="right">
        <React.Suspense fallback={<FlowLoader />}>
          {state.params ? (
            <TransferFundsLayout
              key={state.key}
              fromAccountNo={state.params.fromAccountNo}
              onCancel={transferFundsDialog.dismiss}
              onComplete={transferFundsDialog.complete}
            />
          ) : null}
        </React.Suspense>
      </SheetContent>
    </Sheet>
  );
}

/** Exposes the complete launch API for the transfer-funds flow. */
export function useTransferFunds(): TransferFundsController {
  return controller;
}
