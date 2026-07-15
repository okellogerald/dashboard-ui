"use client";

import type { Wallet } from "@temboplus/tembo-dashboard";
import * as React from "react";
import { FlowLoader } from "@/flows/_shared/flow-loader";
import { Sheet, SheetContent } from "@/shared/components/ui/sheet";
import { createImperativeDialog } from "@/shared/lib/imperative-dialog";
import type { ChangeWalletResult } from "./layout";

const ChangeWalletLayout = React.lazy(() =>
  import("./layout").then((module) => ({ default: module.ChangeWalletLayout })),
);

export type ChangeWalletStartOptions = {
  selectedWalletId: string | null;
  wallets: Wallet[];
};

export type ChangeWalletController = {
  /** Resolves with the chosen wallet, or `null` when the sheet is dismissed. */
  start: (opts: ChangeWalletStartOptions) => Promise<ChangeWalletResult | null>;
};

const changeWalletDialog = createImperativeDialog<ChangeWalletStartOptions, ChangeWalletResult>();

const controller: ChangeWalletController = {
  start: (opts) => changeWalletDialog.show(opts),
};

/** Mounts the change-wallet sheet once for the global imperative controller. */
export function ChangeWalletHost() {
  const state = changeWalletDialog.useState();

  return (
    <Sheet
      dismissible={false}
      onOpenChange={(open) => {
        if (!open) changeWalletDialog.dismiss();
      }}
      open={state.open}
    >
      <SheetContent side="right">
        <React.Suspense fallback={<FlowLoader />}>
          {state.params ? (
            <ChangeWalletLayout
              key={state.key}
              onComplete={changeWalletDialog.complete}
              selectedWalletId={state.params.selectedWalletId}
              wallets={state.params.wallets}
            />
          ) : null}
        </React.Suspense>
      </SheetContent>
    </Sheet>
  );
}

/** Exposes the complete launch API for the change-wallet flow. */
export function useChangeWallet(): ChangeWalletController {
  return controller;
}
