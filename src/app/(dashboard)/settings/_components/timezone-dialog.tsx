"use client";

import { isValidTimezone } from "@temboplus/frontend-core";
import { Check, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/shared/components/ui/input-group";
import { cn } from "@/shared/lib/cn";
import { TIMEZONE_OPTIONS, type TimezoneOption } from "@/shared/lib/date/timezone";

/**
 * Timezone chooser dialog.
 *
 * The search bar is the source of truth: chips and result rows fill it with
 * an IANA id, the user can also type one, and Save persists it only when the
 * text is a valid IANA zone. Suggested chips (operating market + reference
 * zones) sit below the bar as quick fills; once the user types a search the
 * chips give way to matching results. Nothing persists until Save, so
 * cancelling leaves the saved value untouched.
 */

const KNOWN = TIMEZONE_OPTIONS.filter((o) => o.group === "operating" || o.group === "anchors");
const LABELS = new Map(TIMEZONE_OPTIONS.map((o) => [o.value, o.marketLabel ?? o.label]));
const MAX_RESULTS = 50;

/** Human-readable label for a stored timezone value (falls back to the raw IANA id). */
export function timezoneLabel(value: string): string {
  return LABELS.get(value) ?? value;
}

/** Compact chip label: the city segment of the IANA id, e.g. "America/New_York" → "New York". */
function chipLabel(option: TimezoneOption): string {
  const segment = option.value.split("/").pop() ?? option.value;
  return segment.replace(/_/g, " ");
}

export function TimezoneDialog({
  open,
  onOpenChange,
  value,
  onSave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  value: string;
  onSave: (next: string) => void;
}) {
  const [query, setQuery] = useState(value);
  const [searching, setSearching] = useState(false);

  // Re-sync to the saved value whenever the dialog reopens.
  useEffect(() => {
    if (open) {
      setQuery(value);
      setSearching(false);
    }
  }, [open, value]);

  const { results, overflow } = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    const matches = TIMEZONE_OPTIONS.filter(
      (o) =>
        o.value.toLowerCase().includes(trimmed) ||
        o.label.toLowerCase().includes(trimmed) ||
        (o.marketLabel?.toLowerCase().includes(trimmed) ?? false),
    );
    return {
      results: matches.slice(0, MAX_RESULTS),
      overflow: Math.max(0, matches.length - MAX_RESULTS),
    };
  }, [query]);

  const fill = (next: string) => {
    setQuery(next);
    setSearching(false);
  };

  const canSave = isValidTimezone(query.trim());

  const handleSave = () => {
    if (!canSave) return;
    onSave(query.trim());
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[520px] bg-card">
        <DialogHeader>
          <DialogTitle>Select timezone</DialogTitle>
          <DialogDescription>
            Choose how dates and times are displayed across the app
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-3">
          <InputGroup className="bg-background">
            <InputGroupAddon>
              <Search className="size-4 text-muted-foreground" />
            </InputGroupAddon>
            <InputGroupInput
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSearching(e.target.value.trim() !== "");
              }}
              placeholder="Search all timezones…"
              aria-label="Search timezones"
            />
          </InputGroup>

          <div className="min-h-[3rem]">
            {searching ? (
              <div className="max-h-64 overflow-y-auto">
                {results.length === 0 ? (
                  <p className="px-1 py-6 text-center text-sm text-muted-foreground">
                    No timezones match “{query.trim()}”.
                  </p>
                ) : null}
                {results.map((option) => {
                  const active = option.value === query.trim();
                  return (
                    // No listbox/command primitive exists in ui/; native button per the cascade.
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => fill(option.value)}
                      className={cn(
                        "flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-primary/10 dark:hover:bg-white/10",
                        active && "bg-primary/10 font-medium text-foreground dark:bg-white/10",
                      )}
                    >
                      <span className="truncate">{option.marketLabel ?? option.label}</span>
                      {active ? <Check className="size-4 shrink-0 text-primary" /> : null}
                    </button>
                  );
                })}
                {overflow > 0 ? (
                  <p className="px-3 py-2 text-xs text-muted-foreground">
                    +{overflow} more — refine your search
                  </p>
                ) : null}
              </div>
            ) : (
              <div className="flex flex-col gap-2 mt-3">
                <p className="text-xs font-medium text-muted-foreground">Suggested</p>
                <div className="flex flex-wrap gap-2">
                  {KNOWN.map((option) => (
                    <Button
                      key={option.value}
                      type="button"
                      variant="outline"
                      size="sm"
                      className="rounded-full"
                      onClick={() => fill(option.value)}
                    >
                      {chipLabel(option)}
                    </Button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={!canSave}>
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
