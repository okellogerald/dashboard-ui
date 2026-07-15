"use client";

import * as React from "react";
import { FlowLoader } from "@/flows/_shared/flow-loader";
import { Sheet, SheetContent } from "@/shared/components/ui/sheet";
import { createImperativeDialog } from "@/shared/lib/imperative-dialog";
import type { InitiateSettlementResult } from "./layout";

const InitiateSettlementLayout = React.lazy(() =>
  import("./layout").then((module) => ({ default: module.InitiateSettlementLayout })),
);

export type InitiateSettlementStartOptions = {
  /** Pre-selects the source wallet when the sheet opens. */
  fromAccountNo?: string;
};

export type InitiateSettlementController = {
  /** Resolves with the created settlement, or `null` when the sheet is dismissed. */
  start: (opts?: InitiateSettlementStartOptions) => Promise<InitiateSettlementResult | null>;
};

const initiateSettlementDialog = createImperativeDialog<
  InitiateSettlementStartOptions,
  InitiateSettlementResult
>();

const controller: InitiateSettlementController = {
  start: (opts = {}) => initiateSettlementDialog.show(opts),
};

/** Mounts the initiate-settlement sheet once for the global imperative controller. */
export function InitiateSettlementHost() {
  const state = initiateSettlementDialog.useState();

  return (
    <Sheet
      dismissible={false}
      onOpenChange={(open) => {
        if (!open) initiateSettlementDialog.dismiss();
      }}
      open={state.open}
    >
      <SheetContent side="right">
        <React.Suspense fallback={<FlowLoader />}>
          {state.params ? (
            <InitiateSettlementLayout
              fromAccountNo={state.params.fromAccountNo}
              key={state.key}
              onCancel={initiateSettlementDialog.dismiss}
              onComplete={initiateSettlementDialog.complete}
            />
          ) : null}
        </React.Suspense>
      </SheetContent>
    </Sheet>
  );
}

/** Exposes the complete launch API for the initiate-settlement flow. */
export function useInitiateSettlement(): InitiateSettlementController {
  return controller;
}
