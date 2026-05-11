import * as React from "react";

import { Flow, type FlowPropsMap } from "@/flows/_lib/flow-context";

// ---------------------------------------------------------------------------
// Registry types
// ---------------------------------------------------------------------------

type FlowComponent = React.LazyExoticComponent<
  React.ComponentType<FlowPropsMap[Flow]>
>;
export type FlowMode = "modal" | "sheet";

export type FlowRegistryEntry = {
  component: FlowComponent;
  mode: FlowMode;
};

function lazyFlowComponent<TProps extends FlowPropsMap[Flow]>(
  loader: () => Promise<{ default: React.ComponentType<TProps> }>,
): FlowComponent {
  return React.lazy(loader) as FlowComponent;
}

// ---------------------------------------------------------------------------
// Registry — maps each Flow enum to its component + rendering mode.
//
// Components are lazy-loaded so they don't bloat the initial bundle.
// ---------------------------------------------------------------------------

export const flowRegistry = new Map<Flow, FlowRegistryEntry>([
  [
    Flow.DownloadStatement,
    {
      component: lazyFlowComponent(
        () => import("@/flows/download-statement/download-statement-flow"),
      ),
      mode: "sheet",
    },
  ],
  [
    Flow.DownloadCollectionHistory,
    {
      component: lazyFlowComponent(
        () =>
          import(
            "@/flows/download-collection-history/download-collection-history-flow"
          ),
      ),
      mode: "sheet",
    },
  ],
  [
    Flow.DownloadDisbursementHistory,
    {
      component: lazyFlowComponent(
        () =>
          import(
            "@/flows/download-disbursement-history/download-disbursement-history-flow"
          ),
      ),
      mode: "sheet",
    },
  ],
  [
    Flow.CollectionTransactionDetails,
    {
      component: lazyFlowComponent(
        () =>
          import(
            "@/flows/collection-transaction-details/collection-transaction-details-flow"
          ),
      ),
      mode: "sheet",
    },
  ],
  [
    Flow.DisbursementTransactionDetails,
    {
      component: lazyFlowComponent(
        () =>
          import(
            "@/flows/disbursement-transaction-details/disbursement-transaction-details-flow"
          ),
      ),
      mode: "sheet",
    },
  ],
  [
    Flow.Transfer,
    {
      component: lazyFlowComponent(
        () => import("@/flows/transfer/transfer-flow"),
      ),
      mode: "sheet",
    },
  ],
  [
    Flow.WalletInfo,
    {
      component: lazyFlowComponent(
        () => import("@/flows/wallet-info/wallet-info-flow"),
      ),
      mode: "sheet",
    },
  ],
  [
    Flow.ChangeWallet,
    {
      component: lazyFlowComponent(
        () => import("@/flows/change-wallet/change-wallet-flow"),
      ),
      mode: "sheet",
    },
  ],
]);
