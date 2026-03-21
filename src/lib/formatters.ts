import { formatDateTimeLabel } from "@/lib/date";

export function formatCurrency(amount: number, currency: string = "TZS") {
  try {
    return new Intl.NumberFormat("en-US", {
      currency,
      maximumFractionDigits: 0,
      style: "currency",
    }).format(amount);
  } catch {
    return `${amount.toLocaleString("en-US")} ${currency}`;
  }
}

export function formatSignedAmount(
  amount: number,
  currency: string,
  direction: "credit" | "debit",
) {
  const sign = direction === "credit" ? "+" : "-";
  return `${sign}${formatCurrency(amount, currency)}`;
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
