"use client";

import type { Wallet } from "@temboplus/tembo-dashboard";
import * as React from "react";
import type { DisbursementHistoryFilters } from "@/domains/disbursement/history";
import { FlowLoader } from "@/flows/_shared/flow-loader";
import { Sheet, SheetContent } from "@/shared/components/ui/sheet";
import { createImperativeDialog } from "@/shared/lib/imperative-dialog";
import type { DownloadDisbursementHistoryResult } from "./layout";

const DownloadDisbursementHistoryLayout = React.lazy(() =>
  import("./layout").then((module) => ({ default: module.DownloadDisbursementHistoryLayout })),
);

export type DownloadDisbursementHistoryStartOptions = {
  /** The filters currently applied to the history view; the export mirrors them. */
  filters: DisbursementHistoryFilters;
  /** Prefills the wallet selection (e.g. the page's active wallet filter). */
  wallet?: Wallet;
  /** Disbursement wallets available to export from. */
  wallets: Wallet[];
};

export type DownloadDisbursementHistoryController = {
  /** Resolves after a successful download, or `null` when the sheet is dismissed. */
  start: (
    opts: DownloadDisbursementHistoryStartOptions,
  ) => Promise<DownloadDisbursementHistoryResult | null>;
};

const downloadDisbursementHistoryDialog = createImperativeDialog<
  DownloadDisbursementHistoryStartOptions,
  DownloadDisbursementHistoryResult
>();

const controller: DownloadDisbursementHistoryController = {
  start: (opts) => downloadDisbursementHistoryDialog.show(opts),
};

/** Mounts the download-disbursement-history sheet once for the global imperative controller. */
export function DownloadDisbursementHistoryHost() {
  const state = downloadDisbursementHistoryDialog.useState();

  return (
    <Sheet
      dismissible={false}
      onOpenChange={(open) => {
        if (!open) downloadDisbursementHistoryDialog.dismiss();
      }}
      open={state.open}
    >
      <SheetContent side="right">
        <React.Suspense fallback={<FlowLoader />}>
          {state.params ? (
            <DownloadDisbursementHistoryLayout
              key={state.key}
              filters={state.params.filters}
              onCancel={downloadDisbursementHistoryDialog.dismiss}
              onComplete={downloadDisbursementHistoryDialog.complete}
              wallet={state.params.wallet}
              wallets={state.params.wallets}
            />
          ) : null}
        </React.Suspense>
      </SheetContent>
    </Sheet>
  );
}

/** Exposes the complete launch API for the download-disbursement-history flow. */
export function useDownloadDisbursementHistory(): DownloadDisbursementHistoryController {
  return controller;
}
