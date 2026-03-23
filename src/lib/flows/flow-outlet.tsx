"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";

import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
} from "@/components/ui/sheet";
import { useFlow } from "@/lib/flows/flow-context";
import { flowRegistry } from "@/lib/flows/flow-registry";

function FlowSuspenseFallback() {
  return (
    <div className="flex min-h-[12rem] items-center justify-center">
      <Loader2 className="size-5 animate-spin text-muted-foreground" />
    </div>
  );
}

export function FlowOutlet() {
  const { activeFlow, closeFlow } = useFlow();

  if (!activeFlow) {
    return null;
  }

  const entry = flowRegistry.get(activeFlow.flow);

  if (!entry) {
    return null;
  }

  const FlowComponent = entry.component;

  if (entry.mode === "sheet") {
    return (
      <Sheet
        onOpenChange={(open) => {
          if (!open) {
            closeFlow();
          }
        }}
        open
      >
        <SheetContent side="right">
          <React.Suspense fallback={<FlowSuspenseFallback />}>
            <FlowComponent {...activeFlow.props} />
          </React.Suspense>
        </SheetContent>
      </Sheet>
    );
  }

  if (entry.mode === "modal") {
    return (
      <Dialog
        onOpenChange={(open) => {
          if (!open) {
            closeFlow();
          }
        }}
        open
      >
        <DialogContent>
          <React.Suspense fallback={<FlowSuspenseFallback />}>
            <FlowComponent {...activeFlow.props} />
          </React.Suspense>
        </DialogContent>
      </Dialog>
    );
  }

  return null;
}
