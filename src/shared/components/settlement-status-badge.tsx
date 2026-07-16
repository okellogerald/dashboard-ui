import type { Settlement } from "@temboplus/tembo-dashboard";
import { SETTLEMENT_STATUS, SETTLEMENT_STATUS_INFO } from "@temboplus/tembo-dashboard";
import { StatusBadge, type StatusCategory } from "@/shared/components/status-badge";

type SettlementStatusBadgeProps = {
  status: Settlement["status"];
};

export function SettlementStatusBadge({ status }: SettlementStatusBadgeProps) {
  const info = SETTLEMENT_STATUS_INFO[status] ?? SETTLEMENT_STATUS_INFO[SETTLEMENT_STATUS.PENDING];

  return <StatusBadge category={info.category as StatusCategory}>{info.label}</StatusBadge>;
}
