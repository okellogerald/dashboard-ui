import * as React from "react";

import { Flow } from "@/lib/flows/flow-context";

// ---------------------------------------------------------------------------
// Registry types
// ---------------------------------------------------------------------------

export type FlowMode = "modal" | "sheet";

export type FlowRegistryEntry = {
  component: React.LazyExoticComponent<React.ComponentType<any>>;
  mode: FlowMode;
};

// ---------------------------------------------------------------------------
// Registry — maps each Flow enum to its component + rendering mode.
//
// Components are lazy-loaded so they don't bloat the initial bundle.
// ---------------------------------------------------------------------------

export const flowRegistry = new Map<Flow, FlowRegistryEntry>([
  [
    Flow.DownloadStatement,
    {
      component: React.lazy(
        () => import("@/flows/download-statement/download-statement-flow"),
      ),
      mode: "sheet",
    },
  ],
  [
    Flow.DownloadHistory,
    {
      component: React.lazy(
        () => import("@/flows/download-history/download-history-flow"),
      ),
      mode: "sheet",
    },
  ],
  [
    Flow.TransactionDetails,
    {
      component: React.lazy(
        () => import("@/flows/transaction-details/transaction-details-flow"),
      ),
      mode: "sheet",
    },
  ],
  [
    Flow.Transfer,
    {
      component: React.lazy(
        () => import("@/flows/transfer/transfer-flow"),
      ),
      mode: "sheet",
    },
  ],
  [
    Flow.WalletInfo,
    {
      component: React.lazy(
        () => import("@/flows/wallet-info/wallet-info-flow"),
      ),
      mode: "sheet",
    },
  ],
  [
    Flow.ChangeWallet,
    {
      component: React.lazy(
        () => import("@/flows/change-wallet/change-wallet-flow"),
      ),
      mode: "sheet",
    },
  ],
]);
