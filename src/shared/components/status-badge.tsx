import type { ReactNode } from "react";
import { Badge } from "@/shared/components/ui/badge";
import { cn } from "@/shared/lib/utils";

/**
 * Single source of truth for status/flow badge colors across the whole app —
 * collections, disbursements, settlements, and statements. Change a color here
 * and every table and detail sheet updates together.
 *
 * All three transaction domains expose a `statusCategory` of the same shape,
 * and settlements map their own statuses onto the same categories, so one
 * palette keyed by category keeps them identical (e.g. every "pending" is grey).
 */
export type StatusCategory = "success" | "pending" | "failed";

export const STATUS_CATEGORY_STYLES: Record<StatusCategory, string> = {
  success: "bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
  pending: "bg-gray-500/15 text-gray-700 dark:bg-gray-500/20 dark:text-gray-300",
  failed: "bg-rose-500/15 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300",
};

export function StatusBadge({
  category,
  children,
  className,
}: {
  category: StatusCategory;
  children: ReactNode;
  className?: string;
}) {
  return <Badge className={cn(STATUS_CATEGORY_STYLES[category], className)}>{children}</Badge>;
}

/** Statement ledger direction. Credit reads as success-green, debit as failed-red. */
export type FlowDirection = "credit" | "debit";

export const FLOW_STYLES: Record<FlowDirection, string> = {
  credit: STATUS_CATEGORY_STYLES.success,
  debit: STATUS_CATEGORY_STYLES.failed,
};

export function FlowBadge({
  direction,
  children,
  className,
}: {
  direction: FlowDirection;
  children: ReactNode;
  className?: string;
}) {
  return <Badge className={cn(FLOW_STYLES[direction], className)}>{children}</Badge>;
}
