"use client";

import { CheckCircle2, Landmark, Wallet2 } from "lucide-react";
import type * as React from "react";
import { SettlementBankAccountSection } from "@/flows/_shared/settlement-bank-account-section";
import { Button } from "@/shared/components/ui/button";
import {
  DrawerBody,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/shared/components/ui/drawer";
import { PanelSection } from "@/shared/components/ui/panel-section";

export interface ViewSettlementInfoLayoutProps {
  onClose?: () => void;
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

        <SettlementBankAccountSection />
      </DrawerBody>
      <DrawerFooter className="flex-row items-center justify-end gap-2 border-t border-border/80 bg-muted/40 px-5 py-4">
        <Button onClick={onClose} variant="outline" className={"w-full"}>
          Close
        </Button>
      </DrawerFooter>
    </div>
  );
}
