"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";

import type {
  CollectionHistoryFilters,
  CollectionHistoryRow,
} from "@/domains/collection/history";
import type {
  DisbursementHistoryFilters,
  DisbursementHistoryRow,
} from "@/domains/disbursement/history";
import type { WalletStatementRange } from "@/domains/wallet/types";
import type { Wallet } from "@temboplus/tembo-dashboard";

// ---------------------------------------------------------------------------
// Flow enum — every flow in the app gets an entry here
// ---------------------------------------------------------------------------

export enum Flow {
  ChangeWallet = "ChangeWallet",
  CollectionTransactionDetails = "CollectionTransactionDetails",
  DownloadCollectionHistory = "DownloadCollectionHistory",
  DownloadDisbursementHistory = "DownloadDisbursementHistory",
  DownloadStatement = "DownloadStatement",
  DisbursementTransactionDetails = "DisbursementTransactionDetails",
  Transfer = "Transfer",
  WalletInfo = "WalletInfo",
}

// ---------------------------------------------------------------------------
// Props each flow requires — keeps `startFlow` fully typed
// ---------------------------------------------------------------------------

export interface FlowPropsMap {
  [Flow.ChangeWallet]: {
    defaultWalletId: string | null;
    onSelectWallet: (walletId: string) => void;
    selectedWalletId: string | null;
    wallets: Wallet[];
  };
  [Flow.DownloadCollectionHistory]: {
    filters: CollectionHistoryFilters;
    wallet: Wallet;
  };
  [Flow.DownloadDisbursementHistory]: {
    filters: DisbursementHistoryFilters;
    wallet: Wallet;
  };
  [Flow.DownloadStatement]: {
    defaultRange?: WalletStatementRange;
    wallet: Wallet;
  };
  [Flow.CollectionTransactionDetails]: {
    transaction: CollectionHistoryRow;
    walletCurrency: string | null;
  };
  [Flow.DisbursementTransactionDetails]: {
    transaction: DisbursementHistoryRow;
    walletCurrency: string | null;
  };
  [Flow.Transfer]: {
    fromAccountNo?: string;
  };
  [Flow.WalletInfo]: {
    wallet: Wallet;
  };
}

// ---------------------------------------------------------------------------
// Internal state
// ---------------------------------------------------------------------------

type ActiveFlow = {
  flow: Flow;
  originPathname: string;
  props: FlowPropsMap[Flow];
};

type FlowAction =
  | { flow: Flow; originPathname: string; props: FlowPropsMap[Flow]; type: "START_FLOW" }
  | { type: "CLOSE_FLOW" };

type FlowState = {
  activeFlow: ActiveFlow | null;
};

function flowReducer(state: FlowState, action: FlowAction): FlowState {
  switch (action.type) {
    case "START_FLOW":
      return {
        activeFlow: {
          flow: action.flow,
          originPathname: action.originPathname,
          props: action.props,
        },
      };
    case "CLOSE_FLOW":
      return { activeFlow: null };
    default:
      return state;
  }
}

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

type FlowContextValue = {
  activeFlow: ActiveFlow | null;
  closeFlow: () => void;
  startFlow: <F extends Flow>(flow: F, props: FlowPropsMap[F]) => void;
};

const FlowContext = React.createContext<FlowContextValue | null>(null);

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------

export function FlowProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [state, dispatch] = React.useReducer(flowReducer, { activeFlow: null });

  // Keep latest pathname in a ref so startFlow always captures current value
  const pathnameRef = React.useRef(pathname);

  React.useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  const startFlow = React.useCallback(
    <F extends Flow>(flow: F, props: FlowPropsMap[F]) => {
      dispatch({
        flow,
        originPathname: pathnameRef.current,
        props,
        type: "START_FLOW",
      });
    },
    [],
  );

  const closeFlow = React.useCallback(() => {
    const origin = state.activeFlow?.originPathname ?? "/";
    dispatch({ type: "CLOSE_FLOW" });

    // Navigate back to where the flow was started, or fallback to homepage
    if (origin !== pathnameRef.current) {
      router.push(origin);
    }
  }, [state.activeFlow?.originPathname, router]);

  const value = React.useMemo<FlowContextValue>(
    () => ({ activeFlow: state.activeFlow, closeFlow, startFlow }),
    [state.activeFlow, closeFlow, startFlow],
  );

  return <FlowContext value={value}>{children}</FlowContext>;
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export function useFlow() {
  const context = React.useContext(FlowContext);

  if (!context) {
    throw new Error("useFlow must be used within a FlowProvider");
  }

  return context;
}
