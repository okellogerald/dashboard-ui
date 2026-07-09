"use client";

import { Loader2 } from "lucide-react";

/** Suspense fallback shown while a flow's lazy-loaded layout chunk arrives. */
export function FlowLoader() {
  return (
    <div className="flex min-h-[12rem] items-center justify-center">
      <Loader2 className="size-5 animate-spin text-muted-foreground" />
    </div>
  );
}
