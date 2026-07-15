"use client";

import type { SETTLEMENT_ACTION, Settlement } from "@temboplus/tembo-dashboard";
import * as React from "react";
import { FlowLoader } from "@/flows/_shared/flow-loader";
import { AlertDialog, AlertDialogContent } from "@/shared/components/ui/alert-dialog";
import { createImperativeDialog } from "@/shared/lib/imperative-dialog";
import type { ActionSettlementFlowResult } from "./layout";

const ActionSettlementLayout = React.lazy(() =>
  import("./layout").then((module) => ({ default: module.ActionSettlementLayout })),
);

export type ActionSettlementStartOptions = {
  action: SETTLEMENT_ACTION;
  settlement: Settlement;
};

export type ActionSettlementController = {
  /**
   * Resolves with the post-action settlement on success, or `null` when the
   * dialog is dismissed or the action could not be applied.
   */
  start: (opts: ActionSettlementStartOptions) => Promise<ActionSettlementFlowResult | null>;
};

const actionSettlementDialog = createImperativeDialog<
  ActionSettlementStartOptions,
  ActionSettlementFlowResult
>();

const controller: ActionSettlementController = {
  start: (opts) => actionSettlementDialog.show(opts),
};

/** Mounts the approve/reject confirmation dialog once for the global imperative controller. */
export function ActionSettlementHost() {
  const state = actionSettlementDialog.useState();

  return (
    <AlertDialog
      onOpenChange={(open) => {
        if (!open) actionSettlementDialog.dismiss();
      }}
      open={state.open}
    >
      <AlertDialogContent size="sm">
        <React.Suspense fallback={<FlowLoader />}>
          {state.params ? (
            <ActionSettlementLayout
              action={state.params.action}
              key={state.key}
              onCancel={actionSettlementDialog.dismiss}
              onComplete={actionSettlementDialog.complete}
              settlement={state.params.settlement}
            />
          ) : null}
        </React.Suspense>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/** Exposes the complete launch API for the action-settlement flow. */
export function useActionSettlement(): ActionSettlementController {
  return controller;
}
