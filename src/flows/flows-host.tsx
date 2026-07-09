"use client";

import { ChangeWalletHost } from "@/flows/change-wallet";
import { DownloadCollectionHistoryHost } from "@/flows/download-collection-history";
import { DownloadDisbursementHistoryHost } from "@/flows/download-disbursement-history";
import { DownloadStatementHost } from "@/flows/download-statement";
import { TransferFundsHost } from "@/flows/transfer-funds";
import { ViewCollectionDetailsHost } from "@/flows/view-collection-details";
import { ViewDisbursementDetailsHost } from "@/flows/view-disbursement-details";
import { ViewWalletInfoHost } from "@/flows/view-wallet-info";

/**
 * Mounts every dialog/sheet flow host exactly once. Rendered in the dashboard
 * shell so any component can launch a flow through its `use-*` hook without a
 * provider. Each host lazy-loads its layout, so an unopened flow costs nothing
 * beyond the host itself.
 */
export function FlowsHost() {
  return (
    <>
      <ChangeWalletHost />
      <DownloadCollectionHistoryHost />
      <DownloadDisbursementHistoryHost />
      <DownloadStatementHost />
      <TransferFundsHost />
      <ViewCollectionDetailsHost />
      <ViewDisbursementDetailsHost />
      <ViewWalletInfoHost />
    </>
  );
}
