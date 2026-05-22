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
      // `flex flex-col` overrides DialogContent's default `grid` so the
      // header / scrollable body / sticky footer layout works correctly.
      className={cn(
        "top-0 flex h-dvh w-full max-w-[calc(100%-1rem)] translate-x-0 translate-y-0 flex-col gap-0 overflow-hidden rounded-none bg-card p-0 text-card-foreground shadow-[var(--surface-shadow)] ring-border/70 sm:max-w-[28rem]",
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
      className={cn(
        "shrink-0 gap-1 border-b border-border/80 px-5 py-4",
        className,
      )}
      {...props}
    />
  );
}

function SheetTitle({ className, ...props }: React.ComponentProps<typeof DialogTitle>) {
  return <DialogTitle className={cn("text-base font-medium", className)} {...props} />;
}

function SheetDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogDescription>) {
  return <DialogDescription className={cn("text-sm", className)} {...props} />;
}

function SheetBody({ className, ...props }: React.ComponentProps<"div">) {
  // `min-h-0` is required so this flex child can actually shrink below its
  // content size and let `overflow-y-auto` kick in.
  return (
    <div
      className={cn("min-h-0 flex-1 overflow-y-auto px-5 py-4", className)}
      {...props}
    />
  );
}

function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "shrink-0 flex items-center justify-end gap-2 border-t border-border/80 bg-muted/40 px-5 py-4",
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
