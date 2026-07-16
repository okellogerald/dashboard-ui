"use client";

import { Check, Copy } from "lucide-react";
import * as React from "react";
import { toast } from "sonner";

import { cn } from "@/shared/lib/utils";

type CopyableValueProps = {
  value: string | null | undefined;
  className?: string;
  compact?: boolean;
  valueClassName?: string;
};

function resolveText(value: string | null | undefined) {
  if (!value) {
    return "—";
  }

  const trimmed = value.trim();
  return trimmed ? trimmed : "—";
}

function formatCompactValue(value: string) {
  if (value === "—" || value.length <= 8) {
    return value;
  }

  return `${value.slice(0, 3)}...${value.slice(-3)}`;
}

export function CopyableValue({
  value,
  className,
  compact = true,
  valueClassName,
}: CopyableValueProps) {
  const [copied, setCopied] = React.useState(false);
  const timeoutRef = React.useRef<number | null>(null);
  const resolved = resolveText(value);
  const displayValue = compact ? formatCompactValue(resolved) : resolved;

  React.useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  async function handleCopy(event: React.MouseEvent<HTMLButtonElement>) {
    event.stopPropagation();

    if (resolved === "—") {
      return;
    }

    try {
      await navigator.clipboard.writeText(resolved);
      setCopied(true);
      toast.success("Copied to clipboard.");

      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
      }

      timeoutRef.current = window.setTimeout(() => {
        setCopied(false);
      }, 1500);
    } catch {
      toast.error("Unable to copy value.");
    }
  }

  if (resolved === "—") {
    return <span className={cn(valueClassName)}>—</span>;
  }

  return (
    <button
      aria-label={`Copy ${resolved}`}
      className={cn(
        "inline-flex max-w-full items-center gap-1.5 rounded-md px-1 py-0.5 text-left align-middle transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
        className,
      )}
      onClick={handleCopy}
      title="Copy value"
      type="button"
    >
      <span
        // Inherit size/weight/color from the surrounding cell or detail row so a
        // copyable value matches its neighbours (text-sm in tables, text-xs in
        // sheets) instead of forcing its own typography.
        className={cn("min-w-0", valueClassName)}
        title={resolved}
      >
        {displayValue}
      </span>
      {copied ? (
        <Check className="size-3 text-emerald-600 dark:text-emerald-400" />
      ) : (
        <Copy className="size-3 text-muted-foreground" />
      )}
    </button>
  );
}
