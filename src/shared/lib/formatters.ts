import { Amount } from "@temboplus/frontend-core";
import { formatDateTimeLabel } from "@/shared/lib/date";

export function formatCurrency(amount: number, currency: string = "TZS") {
  if (!Amount.canConstruct(amount, currency as never)) {
    return `${amount.toLocaleString("en-US")} ${currency}`;
  }

  return Amount.from(amount, currency as never)!.toWholeNumber();
}

export function formatCurrencyWithCode(
  amount: number,
  currency: string = "TZS",
) {
  if (!Amount.canConstruct(amount, currency as never)) {
    return `${currency} ${amount.toLocaleString("en-US")}`;
  }

  return `${currency} ${Amount.from(amount, currency as never)!.toWholeNumber()}`;
}

export function formatTransactionTimestamp(timestamp: string) {
  return formatDateTimeLabel(timestamp);
}

export function getInitials(value: string) {
  const parts = value.trim().split(/\s+/).slice(0, 2);
  return parts.map((part) => part[0]?.toUpperCase() ?? "").join("");
}

export function formatCompactName(value: string) {
  const parts = value.trim().split(/\s+/).filter(Boolean);

  if (parts.length >= 2) {
    return `${parts[0]} ${parts[1][0]?.toUpperCase() ?? ""}.`;
  }

  return parts[0] ?? "";
}
