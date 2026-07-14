import type { Settlement } from "@temboplus/tembo-dashboard";
import { SETTLEMENT_STATUS, SETTLEMENT_STATUS_INFO } from "@temboplus/tembo-dashboard";
import { Badge } from "@/shared/components/ui/badge";

const CATEGORY_STYLES: Record<string, string> = {
  failed: "bg-rose-500/15 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300",
  pending: "bg-amber-500/15 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300",
  success: "bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
};

type SettlementStatusBadgeProps = {
  status: Settlement["status"];
};

export function SettlementStatusBadge({ status }: SettlementStatusBadgeProps) {
  const info = SETTLEMENT_STATUS_INFO[status] ?? SETTLEMENT_STATUS_INFO[SETTLEMENT_STATUS.PENDING];

  return <Badge className={CATEGORY_STYLES[info.category]}>{info.label}</Badge>;
}
