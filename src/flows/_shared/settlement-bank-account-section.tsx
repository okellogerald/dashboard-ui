"use client";

import { Country } from "@temboplus/frontend-core";
import type { SettlementAccount } from "@temboplus/tembo-dashboard";
import { AlertTriangle, ChevronDown, ChevronUp, Landmark, Loader2 } from "lucide-react";
import { useState } from "react";
import { VendorQueries } from "@/domains/vendor/queries";
import { Button } from "@/shared/components/ui/button";
import { PanelSection } from "@/shared/components/ui/panel-section";
import { cn } from "@/shared/lib/utils";

function BankDetailRow({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div className="flex flex-col items-start gap-1 py-1">
      <span className="w-36 shrink-0 text-xs font-normal text-muted-foreground">{label}</span>
      <span className="min-w-0 flex-1 text-xs font-medium text-foreground">{value || "—"}</span>
    </div>
  );
}

export interface SettlementBankAccountDetailsProps {
  className?: string;
  settlementAccount: SettlementAccount;
}

/** The complete bank metadata block shared by every settlement flow. */
export function SettlementBankAccountDetails({
  className,
  settlementAccount,
}: SettlementBankAccountDetailsProps) {
  const country = Country.fromCode(settlementAccount.bank.countryCode);

  return (
    <div className={cn("rounded-md bg-muted/50 px-3 py-2", className)}>
      <BankDetailRow label="Account Name" value={settlementAccount.accountName} />
      <BankDetailRow label="Account Number" value={settlementAccount.accountNo} />
      <BankDetailRow label="Bank Name" value={settlementAccount.bank.officialName} />
      <BankDetailRow label="SWIFT/BIC Code" value={settlementAccount.bank.bic} />
      {country ? <BankDetailRow label="Country" value={country.name} /> : null}
      <BankDetailRow label="Country Code" value={settlementAccount.bank.countryCode} />
      {country ? <BankDetailRow label="Currency" value={country.currencyCode} /> : null}
    </div>
  );
}

export interface CollapsibleSettlementBankAccountCardProps {
  settlementAccount: SettlementAccount;
}

/** Compact by default, with the complete bank metadata available on demand. */
export function CollapsibleSettlementBankAccountCard({
  settlementAccount,
}: CollapsibleSettlementBankAccountCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="relative">
      {isExpanded ? (
        <SettlementBankAccountDetails className="pr-12" settlementAccount={settlementAccount} />
      ) : (
        <div className="flex flex-col gap-1 rounded-md bg-muted/50 px-3 py-2 pr-12">
          <p className="text-xs font-medium text-foreground">{settlementAccount.accountName}</p>
          <p className="text-xs text-foreground">
            {settlementAccount.accountNo} ({settlementAccount.bank.shortName})
          </p>
        </div>
      )}
      <Button
        aria-expanded={isExpanded}
        aria-label={
          isExpanded
            ? "Collapse settlement bank account details"
            : "Expand settlement bank account details"
        }
        className="absolute top-2 right-2"
        onClick={() => {
          setIsExpanded((expanded) => !expanded);
        }}
        size="icon-sm"
        type="button"
        variant="ghost"
      >
        {isExpanded ? <ChevronUp aria-hidden="true" /> : <ChevronDown aria-hidden="true" />}
      </Button>
    </div>
  );
}

export interface SettlementBankAccountSectionProps {
  /** Panel title. Defaults to the general "Your Settlement Bank Account". */
  title?: string;
  /** Helper line under the title. Defaults to the general phrasing. */
  description?: string;
}

/**
 * The vendor's configured settlement bank account, loaded from `vendor/me`.
 * Shared between the "About Settlements" drawer and the "Settlement Details"
 * flow. Callers can override the title/description so each surface reads
 * naturally (e.g. tense that matches a settlement's status).
 */
export function SettlementBankAccountSection({
  title = "Your Settlement Bank Account",
  description = "Settlements are paid out to this account.",
}: SettlementBankAccountSectionProps = {}) {
  const vendorQuery = VendorQueries.useFetchVendorProfile();
  const settlementAccount = vendorQuery.data?.settlementAccount ?? null;

  return (
    <PanelSection description={description} title={title}>
      {vendorQuery.isLoading ? (
        <div className="flex items-center justify-center py-6">
          <Loader2 className="size-5 animate-spin text-muted-foreground" />
        </div>
      ) : vendorQuery.isError ? (
        <div className="flex items-start gap-2 rounded-md bg-rose-500/10 p-3 text-sm text-rose-700 dark:text-rose-300">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <span>Unable to load your bank details. {vendorQuery.error.message}</span>
        </div>
      ) : settlementAccount ? (
        <CollapsibleSettlementBankAccountCard settlementAccount={settlementAccount} />
      ) : (
        <div className="flex items-start gap-2 rounded-md bg-amber-500/10 p-3 text-sm text-amber-700 dark:text-amber-300">
          <Landmark className="mt-0.5 size-4 shrink-0" />
          <span>
            Your account has no settlement bank account configured yet. Contact support to set one
            up.
          </span>
        </div>
      )}
    </PanelSection>
  );
}
