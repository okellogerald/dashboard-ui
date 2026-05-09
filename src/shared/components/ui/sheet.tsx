"use client";

import * as React from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { cn } from "@/shared/lib/utils";

function Sheet(props: React.ComponentProps<typeof Dialog>) {
  return <Dialog {...props} />;
}

function SheetContent({
  className,
  side = "right",
  ...props
}: React.ComponentProps<typeof DialogContent> & {
  side?: "left" | "right";
}) {
  return (
    <DialogContent
      className={cn(
        "top-0 h-dvh w-full max-w-[calc(100%-1rem)] translate-x-0 translate-y-0 rounded-none bg-card p-0 text-card-foreground shadow-[var(--surface-shadow)] ring-border/70 sm:max-w-[28rem]",
        side === "right"
          ? "right-0 left-auto border-l data-open:slide-in-from-right data-closed:slide-out-to-right"
          : "left-0 right-auto border-r data-open:slide-in-from-left data-closed:slide-out-to-left",
        className,
      )}
      {...props}
    />
  );
}

function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <DialogHeader
      className={cn("gap-1 border-b border-border/80 px-5 py-4", className)}
      {...props}
    />
  );
}

function SheetTitle({ className, ...props }: React.ComponentProps<typeof DialogTitle>) {
  return <DialogTitle className={cn("text-lg", className)} {...props} />;
}

function SheetDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogDescription>) {
  return <DialogDescription className={cn("text-sm", className)} {...props} />;
}

function SheetBody({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("flex-1 overflow-y-auto px-5 py-4", className)} {...props} />;
}

function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex items-center justify-end gap-2 border-t border-border/80 bg-muted/40 px-5 py-4",
        className,
      )}
      {...props}
    />
  );
}

export {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
};
