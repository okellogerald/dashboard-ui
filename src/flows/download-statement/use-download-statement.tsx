"use client";

import type { Wallet } from "@temboplus/tembo-dashboard";
import * as React from "react";
import type { WalletStatementRange } from "@/domains/wallet/types";
import { FlowLoader } from "@/flows/_shared/flow-loader";
import { Sheet, SheetContent } from "@/shared/components/ui/sheet";
import { createImperativeDialog } from "@/shared/lib/imperative-dialog";
import type { DownloadStatementResult } from "./layout";

const DownloadStatementLayout = React.lazy(() =>
  import("./layout").then((module) => ({ default: module.DownloadStatementLayout })),
);

export type DownloadStatementStartOptions = {
  /**
   * Pre-fills the date-range picker when the sheet opens. Callers typically
   * pass the range the user is currently viewing so the export feels
   * continuous with the view.
   */
  defaultRange?: WalletStatementRange;
  wallet: Wallet;
};

export type DownloadStatementController = {
  /** Resolves after a successful download, or `null` when the sheet is dismissed. */
  start: (opts: DownloadStatementStartOptions) => Promise<DownloadStatementResult | null>;
};

const downloadStatementDialog = createImperativeDialog<
  DownloadStatementStartOptions,
  DownloadStatementResult
>();

const controller: DownloadStatementController = {
  start: (opts) => downloadStatementDialog.show(opts),
};

/** Mounts the download-statement sheet once for the global imperative controller. */
export function DownloadStatementHost() {
  const state = downloadStatementDialog.useState();

  return (
    <Sheet
      dismissible={false}
      onOpenChange={(open) => {
        if (!open) downloadStatementDialog.dismiss();
      }}
      open={state.open}
    >
      <SheetContent side="right">
        <React.Suspense fallback={<FlowLoader />}>
          {state.params ? (
            <DownloadStatementLayout
              key={state.key}
              defaultRange={state.params.defaultRange}
              onCancel={downloadStatementDialog.dismiss}
              onComplete={downloadStatementDialog.complete}
              wallet={state.params.wallet}
            />
          ) : null}
        </React.Suspense>
      </SheetContent>
    </Sheet>
  );
}

/** Exposes the complete launch API for the download-statement flow. */
export function useDownloadStatement(): DownloadStatementController {
  return controller;
}
