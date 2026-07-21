"use client";

import type { Wallet } from "@temboplus/tembo-dashboard";
import * as React from "react";
import type { CollectionHistoryFilters } from "@/domains/collection/history";
import { FlowLoader } from "@/flows/_shared/flow-loader";
import { Sheet, SheetContent } from "@/shared/components/ui/sheet";
import { createImperativeDialog } from "@/shared/lib/imperative-dialog";
import type { DownloadCollectionHistoryResult } from "./layout";

const DownloadCollectionHistoryLayout = React.lazy(() =>
  import("./layout").then((module) => ({ default: module.DownloadCollectionHistoryLayout })),
);

export type DownloadCollectionHistoryStartOptions = {
  /** The filters currently applied to the history view; the export mirrors them. */
  filters: CollectionHistoryFilters;
  /** Prefills the wallet selection (e.g. the page's active wallet filter). */
  wallet?: Wallet;
  /** Collection wallets available to export from. */
  wallets: Wallet[];
};

export type DownloadCollectionHistoryController = {
  /** Resolves after a successful download, or `null` when the sheet is dismissed. */
  start: (
    opts: DownloadCollectionHistoryStartOptions,
  ) => Promise<DownloadCollectionHistoryResult | null>;
};

const downloadCollectionHistoryDialog = createImperativeDialog<
  DownloadCollectionHistoryStartOptions,
  DownloadCollectionHistoryResult
>();

const controller: DownloadCollectionHistoryController = {
  start: (opts) => downloadCollectionHistoryDialog.show(opts),
};

/** Mounts the download-collection-history sheet once for the global imperative controller. */
export function DownloadCollectionHistoryHost() {
  const state = downloadCollectionHistoryDialog.useState();

  return (
    <Sheet
      dismissible={false}
      onOpenChange={(open) => {
        if (!open) downloadCollectionHistoryDialog.dismiss();
      }}
      open={state.open}
    >
      <SheetContent side="right">
        <React.Suspense fallback={<FlowLoader />}>
          {state.params ? (
            <DownloadCollectionHistoryLayout
              key={state.key}
              filters={state.params.filters}
              onCancel={downloadCollectionHistoryDialog.dismiss}
              onComplete={downloadCollectionHistoryDialog.complete}
              wallet={state.params.wallet}
              wallets={state.params.wallets}
            />
          ) : null}
        </React.Suspense>
      </SheetContent>
    </Sheet>
  );
}

/** Exposes the complete launch API for the download-collection-history flow. */
export function useDownloadCollectionHistory(): DownloadCollectionHistoryController {
  return controller;
}
