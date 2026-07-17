"use client";

import type { Settlement } from "@temboplus/tembo-dashboard";
import { Check, EllipsisVertical, Eye, X } from "lucide-react";
import { SettlementStatusBadge } from "@/shared/components/settlement-status-badge";
import { AmountValue } from "@/shared/components/ui/amount-value";
import { Button } from "@/shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import { useFormatDateTimeWithSeconds } from "@/shared/lib/date/timezone";

// Settlement payloads carry no currency; the settlement API operates in TZS.
const SETTLEMENT_CURRENCY = "TZS";

type SettlementsTableProps = {
  canAction: boolean;
  onApprove: (settlement: Settlement) => void;
  onOpenSettlement: (settlement: Settlement) => void;
  onReject: (settlement: Settlement) => void;
  settlements: Settlement[];
};

type SettlementActionsMenuProps = Pick<
  SettlementsTableProps,
  "canAction" | "onApprove" | "onOpenSettlement" | "onReject"
> & {
  settlement: Settlement;
};

function SettlementActionsMenu({
  canAction,
  onApprove,
  onOpenSettlement,
  onReject,
  settlement,
}: SettlementActionsMenuProps) {
  const isPending = settlement.isPending();
  const canUpdate = canAction && isPending;
  const disabledReason = isPending
    ? "Your role does not permit actioning settlements"
    : "Only pending settlements can be actioned";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Open settlement actions"
        onClick={(event) => {
          event.stopPropagation();
        }}
        render={<Button size="icon-sm" variant="ghost" />}
        title="Open settlement actions"
      >
        <EllipsisVertical aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="min-w-44"
        onClick={(event) => {
          event.stopPropagation();
        }}
      >
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={() => onOpenSettlement(settlement)}>
            <Eye aria-hidden="true" />
            View Details
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={!canUpdate}
            onClick={() => onApprove(settlement)}
            title={canUpdate ? "Approve settlement" : disabledReason}
          >
            <Check aria-hidden="true" />
            Approve
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={!canUpdate}
            onClick={() => onReject(settlement)}
            title={canUpdate ? "Reject settlement" : disabledReason}
            variant="destructive"
          >
            <X aria-hidden="true" />
            Reject
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function SettlementsTable({
  canAction,
  onApprove,
  onOpenSettlement,
  onReject,
  settlements,
}: SettlementsTableProps) {
  const fmtDateTime = useFormatDateTimeWithSeconds();

  return (
    <div className="h-full overflow-auto">
      <Table className="min-w-180 table-auto">
        <TableHeader className="sticky top-0 z-10 bg-surface shadow-[0_1px_0_rgba(15,23,42,0.06)] dark:bg-secondary dark:shadow-[0_1px_0_rgba(255,255,255,0.05)]">
          <TableRow className="hover:bg-transparent">
            <TableHead className="w-18 text-center">#</TableHead>
            <TableHead className="min-w-44">{"Created".toUpperCase()}</TableHead>
            <TableHead className="min-w-64">{"Description".toUpperCase()}</TableHead>
            <TableHead className="min-w-36 text-right">{"Amount".toUpperCase()}</TableHead>
            <TableHead className="min-w-28 text-center">{"Status".toUpperCase()}</TableHead>
            <TableHead className="w-20 text-right">{"Actions".toUpperCase()}</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {settlements.map((settlement, index) => (
            <TableRow
              className="cursor-pointer"
              key={settlement.id}
              onClick={() => onOpenSettlement(settlement)}
            >
              <TableCell className="text-center tabular-nums">{index + 1}</TableCell>
              <TableCell className="whitespace-nowrap">
                {fmtDateTime(settlement.createdAt)}
              </TableCell>
              <TableCell className="min-w-64 max-w-96">
                <span className="block truncate" title={settlement.description}>
                  {settlement.description}
                </span>
              </TableCell>
              <TableCell className="text-right">
                <AmountValue
                  amount={settlement.amount.numericValue}
                  currency={SETTLEMENT_CURRENCY}
                />
              </TableCell>
              <TableCell className="text-center">
                <SettlementStatusBadge status={settlement.status} />
              </TableCell>
              <TableCell className="text-right">
                <SettlementActionsMenu
                  canAction={canAction}
                  onApprove={onApprove}
                  onOpenSettlement={onOpenSettlement}
                  onReject={onReject}
                  settlement={settlement}
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
