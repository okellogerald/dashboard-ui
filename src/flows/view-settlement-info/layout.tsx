"use client";

import { AlertTriangle, CheckCircle2, Landmark, Loader2, Wallet2 } from "lucide-react";
import type * as React from "react";
import { VendorQueries } from "@/domains/vendor/queries";
import { Button } from "@/shared/components/ui/button";
import {
  DrawerBody,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/shared/components/ui/drawer";
import { PanelSection } from "@/shared/components/ui/panel-section";
import { Bank, BankFactory, Country } from "@temboplus/frontend-core";

export interface ViewSettlementInfoLayoutProps {
  onClose?: () => void;
}

function BankDetailRow({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div className="flex flex-col items-start gap-1 py-1">
      <span className="w-36 shrink-0 text-xs font-normal text-muted-foreground">{label}</span>
      <span className="min-w-0 flex-1 text-sm font-medium text-foreground">{value || "—"}</span>
    </div>
  );
}

function InfoPoint({
  children,
  icon: Icon,
}: {
  children: React.ReactNode;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted">
        <Icon className="size-4 text-muted-foreground" />
      </div>
      <p className="text-sm text-muted-foreground">{children}</p>
    </div>
  );
}

export function ViewSettlementInfoLayout({ onClose }: ViewSettlementInfoLayoutProps) {
  const vendorQuery = VendorQueries.useFetchVendorProfile();
  const vendor = vendorQuery.data;
  const hasBankDetails = vendor?.hasBankDetails() ?? false;
  const bank: Bank | undefined = BankFactory.getInstance().create(vendor?.bankCode)
  const country = bank?.countryCode
    ? Country.fromCode(bank.countryCode)
    : undefined;

  return (
    <div className="flex h-full flex-col">
      <DrawerHeader className="gap-1 border-b border-border/80 px-5 py-4">
        <DrawerTitle>About Settlements</DrawerTitle>
        <DrawerDescription>How moving funds to your bank account works</DrawerDescription>
      </DrawerHeader>
      <DrawerBody className="space-y-5">
        <PanelSection title="How it works">
          <div className="space-y-4">
            <InfoPoint icon={Wallet2}>
              Initiating a settlement sends money from a source wallet you choose to your
              pre-configured settlement bank account.
            </InfoPoint>
            <InfoPoint icon={Landmark}>
              The settlement bank account is a local-currency bank account, so the source wallet
              must be in the same currency as the bank account.
            </InfoPoint>
            <InfoPoint icon={CheckCircle2}>
              A settlement starts out pending and must be approved by a teammate before the funds
              are paid out. The person who initiates a settlement cannot approve it themselves.
            </InfoPoint>
          </div>
        </PanelSection>

        <PanelSection
          description="Settlements are paid out to this account."
          title="Your Settlement Bank Account"
        >
          {vendorQuery.isLoading ? (
            <div className="flex items-center justify-center py-6">
              <Loader2 className="size-5 animate-spin text-muted-foreground" />
            </div>
          ) : vendorQuery.isError ? (
            <div className="flex items-start gap-2 rounded-md bg-rose-500/10 p-3 text-sm text-rose-700 dark:text-rose-300">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />
              <span>Unable to load your bank details. {vendorQuery.error.message}</span>
            </div>
          ) : hasBankDetails ? (
            <div className="rounded-md bg-muted/50 px-3 py-2">
              <BankDetailRow
                label="Account Name"
                value={vendor?.bankAccountName}
              />

              {bank && (
                <BankDetailRow
                  label="Bank Name"
                  value={bank.officialName}
                />
              )}

              <BankDetailRow
                label="Account Number"
                value={vendor?.bankAccountNo}
              />

              <BankDetailRow
                label="SWIFT/BIC Code"
                value={vendor?.bankCode}
              />

              {country && (
                <>
                  <BankDetailRow label="Country" value={country.name} />
                  <BankDetailRow label="Currency" value={country.currencyCode} />
                </>
              )}
            </div>
          ) : (
            <div className="flex items-start gap-2 rounded-md bg-amber-500/10 p-3 text-sm text-amber-700 dark:text-amber-300">
              <Landmark className="mt-0.5 size-4 shrink-0" />
              <span>
                Your account has no settlement bank account configured yet. Contact support to set
                one up.
              </span>
            </div>
          )}
        </PanelSection>
      </DrawerBody>
      <DrawerFooter className="flex-row items-center justify-end gap-2 border-t border-border/80 bg-muted/40 px-5 py-4">
        <Button onClick={onClose} variant="outline" className={"w-full"}>
          Close
        </Button>
      </DrawerFooter>
    </div>
  );
}
