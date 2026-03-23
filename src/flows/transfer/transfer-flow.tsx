"use client";

import * as React from "react";
import { ArrowLeftRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  SheetBody,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useFlow, type FlowPropsMap, Flow } from "@/lib/flows";

type Props = FlowPropsMap[Flow.Transfer];

export default function TransferFlow(_props: Props) {
  const { closeFlow } = useFlow();

  return (
    <div className="flex h-full flex-col">
      <SheetHeader>
        <SheetTitle>Transfer</SheetTitle>
        <SheetDescription>
          Initiate a transfer between wallets.
        </SheetDescription>
      </SheetHeader>
      <SheetBody className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-muted">
          <ArrowLeftRight className="size-6 text-muted-foreground" />
        </div>
        <div className="space-y-1">
          <p className="text-sm font-medium text-foreground">Coming Soon</p>
          <p className="text-sm text-muted-foreground">
            The transfer feature is under development and will be available
            soon.
          </p>
        </div>
      </SheetBody>
      <SheetFooter>
        <Button onClick={closeFlow} variant="outline">
          Close
        </Button>
      </SheetFooter>
    </div>
  );
}
