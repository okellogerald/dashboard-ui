"use client";

import type { ColumnDef } from "@tanstack/react-table";
import type { Settlement } from "@temboplus/tembo-dashboard";
import { Check, X } from "lucide-react";
import * as React from "react";
import { WalletQueries } from "@/domains/wallet/queries";
import { SettlementStatusBadge } from "@/shared/components/settlement-status-badge";
import { AmountValue } from "@/shared/components/ui/amount-value";
import { Button } from "@/shared/components/ui/button";
import { CopyableValue } from "@/shared/components/ui/copyable-value";
import { DataTable } from "@/shared/components/ui/data-table";
import { useFormatDateTimeWithSeconds } from "@/shared/lib/date/timezone";

// Settlement payloads carry no currency; the settlement API operates in TZS.
const SETTLEMENT_CURRENCY = "TZS";

type SettlementsTableProps = {
  canAction: boolean;
  columnControlsId?: string;
  onApprove: (settlement: Settlement) => void;
  onOpenSettlement: (settlement: Settlement) => void;
  onReject: (settlement: Settlement) => void;
  settlements: Settlement[];
};

export function SettlementsTable({
  canAction,
  columnControlsId,
  onApprove,
  onOpenSettlement,
  onReject,
  settlements,
}: SettlementsTableProps) {
  const fmtDateTime = useFormatDateTimeWithSeconds();
  const walletsQuery = WalletQueries.useFetchAllWallets();

  const walletNamesByAccountNo = React.useMemo(() => {
    const map = new Map<string, string>();
    for (const wallet of walletsQuery.data ?? []) {
      map.set(wallet.accountNo, wallet.accountName);
    }
    return map;
  }, [walletsQuery.data]);

  const columns = React.useMemo<ColumnDef<Settlement, unknown>[]>(
    () => [
      {
        accessorKey: "createdAt",
        cell: ({ row }) => (
          <span className="whitespace-nowrap">{fmtDateTime(row.original.createdAt)}</span>
        ),
        header: "Created",
        meta: { label: "Created" },
        size: 190,
      },
      {
        accessorKey: "description",
        cell: ({ row }) => (
          <span className="block truncate" title={row.original.description}>
            {row.original.description}
          </span>
        ),
        header: "Description",
        meta: { label: "Description" },
        size: 280,
      },
      {
        accessorKey: "accountNo",
        cell: ({ row }) => {
          const name = walletNamesByAccountNo.get(row.original.accountNo);
          return (
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="" title={name}>
                {name}
              </span>
            </div>
          );
        },
        header: "Wallet",
        meta: { label: "Source Wallet" },
        size: 200,
      },
      {
        accessorKey: "amount",
        cell: ({ row }) => (
          <AmountValue amount={row.original.amount.numericValue} currency={SETTLEMENT_CURRENCY} />
        ),
        header: "Amount",
        meta: { align: "right", label: "Amount" },
        size: 150,
      },
      {
        accessorKey: "status",
        cell: ({ row }) => <SettlementStatusBadge status={row.original.status} />,
        header: "Status",
        meta: { align: "center", label: "Status" },
        size: 110,
      },
      {
        accessorKey: "actionedAt",
        cell: ({ row }) =>
          row.original.actionedAt ? (
            <span className="whitespace-nowrap">{fmtDateTime(row.original.actionedAt)}</span>
          ) : (
            <span className="text-muted-foreground">—</span>
          ),
        header: "Actioned",
        meta: { label: "Actioned" },
        size: 190,
      },
      {
        cell: ({ row }) =>
          row.original.isPending() ? (
            <div className="flex items-center justify-end gap-1.5">
              <Button
                disabled={!canAction}
                onClick={(event) => {
                  event.stopPropagation();
                  onApprove(row.original);
                }}
                size="sm"
                title={
                  canAction
                    ? "Approve settlement"
                    : "Your role does not permit approving settlements"
                }
                variant="outline"
              >
                <Check className="size-3.5" />
                Approve
              </Button>
              <Button
                className="text-rose-600 hover:text-rose-600 dark:text-rose-400 dark:hover:text-rose-400"
                disabled={!canAction}
                onClick={(event) => {
                  event.stopPropagation();
                  onReject(row.original);
                }}
                size="sm"
                title={
                  canAction
                    ? "Reject settlement"
                    : "Your role does not permit rejecting settlements"
                }
                variant="outline"
              >
                <X className="size-3.5" />
                Reject
              </Button>
            </div>
          ) : null,
        enableResizing: false,
        header: "Actions",
        id: "actions",
        meta: { align: "right", label: "Actions" },
        size: 200,
      },
    ],
    [canAction, fmtDateTime, onApprove, onReject, walletNamesByAccountNo],
  );

  return (
    <DataTable
      columnControlsId={columnControlsId}
      columns={columns}
      data={settlements}
      getRowId={(settlement) => settlement.id}
      onRowClick={onOpenSettlement}
      tableId="settlements"
    />
  );
}
