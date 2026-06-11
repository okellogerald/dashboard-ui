"use client";

import { XIcon } from "lucide-react";
import * as React from "react";

import { cn } from "@/shared/lib/utils";

/**
 * Paste-friendly multi-value chip input.
 *
 * Designed for bulk-pasting IDs / references:
 *
 *   - **Paste:** splits the clipboard text on commas, semicolons, whitespace
 *     and newlines, then dedupes against existing chips. Paste 100 newline-
 *     separated IDs from a spreadsheet → 100 chips in one move.
 *   - **Type:** same delimiters auto-commit the current token. Enter also
 *     commits. Backspace on an empty input removes the last chip.
 *   - **Display:** first `visibleLimit` chips render inline; the rest are
 *     summarized as a `+N more` pill (with the overflow values in its
 *     `title` for quick inspection).
 *
 * The chip styling matches the shadcn `Combobox` chips. The container styling
 * matches the `Input` component at `size="sm"`.
 */

const SPLIT_RE = /[\s,;]+/;

export interface TextChipInputProps {
  /** Currently committed chip values. */
  value: string[];
  /** Called whenever chips change (commit, paste, removal, dedup). */
  onChange: (next: string[]) => void;
  /** Placeholder for the inline text input (shown when no chips). */
  placeholder?: string;
  /** Disables the entire control. */
  disabled?: boolean;
  /** Extra classes for the outer container. */
  className?: string;
  /** ARIA label for the text input. */
  ariaLabel?: string;
  /** Maximum chips to render inline. Remainder shown as `+N more`. Default 3. */
  visibleLimit?: number;
}

function tokenize(text: string): string[] {
  return text
    .split(SPLIT_RE)
    .map((t) => t.trim())
    .filter(Boolean);
}

function mergeUnique(existing: string[], incoming: string[]): string[] {
  if (incoming.length === 0) return existing;
  const seen = new Set(existing);
  const out = [...existing];
  for (const t of incoming) {
    if (seen.has(t)) continue;
    seen.add(t);
    out.push(t);
  }
  return out;
}

export function TextChipInput({
  value,
  onChange,
  placeholder,
  disabled,
  className,
  ariaLabel,
  visibleLimit = 3,
}: TextChipInputProps) {
  const [input, setInput] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);

  const commit = React.useCallback(
    (raw: string) => {
      const tokens = tokenize(raw);
      if (tokens.length === 0) return;
      onChange(mergeUnique(value, tokens));
      setInput("");
    },
    [onChange, value],
  );

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    const key = event.key;

    // Delimiter keys commit the current token (if any) and swallow the keystroke
    // so the delimiter character doesn't end up in the input.
    if (key === "Enter" || key === "," || key === ";" || key === "Tab" || key === " ") {
      if (input.trim()) {
        event.preventDefault();
        commit(input);
      }
      return;
    }

    // Backspace on empty input removes the most recent chip.
    if (key === "Backspace" && !input && value.length > 0) {
      event.preventDefault();
      onChange(value.slice(0, -1));
    }
  }

  function handlePaste(event: React.ClipboardEvent<HTMLInputElement>) {
    const pasted = event.clipboardData.getData("text");
    const tokens = tokenize(pasted);
    if (tokens.length === 0) return;
    event.preventDefault();
    // Include any partial value the user had already typed before pasting.
    const combined = input.trim() ? [input.trim(), ...tokens] : tokens;
    onChange(mergeUnique(value, combined));
    setInput("");
  }

  function handleBlur() {
    // Safety net: if the user typed something and tabs away without pressing
    // a delimiter, commit it anyway so it isn't silently dropped.
    if (input.trim()) commit(input);
  }

  function removeChip(chip: string) {
    onChange(value.filter((v) => v !== chip));
    inputRef.current?.focus();
  }

  function clearAll() {
    onChange([]);
    setInput("");
    inputRef.current?.focus();
  }

  function handleContainerMouseDown(event: React.MouseEvent<HTMLDivElement>) {
    // Click on bare container area focuses the input; clicks on chips /
    // remove-buttons keep their own behavior.
    if (event.target === event.currentTarget) {
      event.preventDefault();
      inputRef.current?.focus();
    }
  }

  const visible = value.slice(0, visibleLimit);
  const overflow = value.length - visible.length;
  const overflowList = overflow > 0 ? value.slice(visibleLimit).join(", ") : undefined;

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: The container only forwards bare-area mouse focus to its nested input and is not itself a control.
    <div
      // Mirror the standard `Input` at `size="sm"` as used in the filter
      // sheets: `bg-background` body, focus shifts the border to `primary`,
      // no ring/shadow.
      className={cn(
        "flex min-h-8 w-full min-w-0 flex-wrap items-center gap-1.5 rounded-[min(var(--radius-md),10px)] border border-transparent bg-background px-2 py-1 text-sm transition-colors focus-within:border-primary dark:bg-input/30",
        disabled && "pointer-events-none cursor-not-allowed opacity-50",
        className,
      )}
      onMouseDown={handleContainerMouseDown}
      data-slot="text-chip-input"
    >
      {visible.map((chip) => (
        <span
          key={chip}
          className="inline-flex h-6 items-center gap-1 rounded-sm bg-muted pl-2 text-xs font-medium text-foreground"
        >
          <span className="max-w-[18ch] truncate" title={chip}>
            {chip}
          </span>
          <button
            type="button"
            onClick={() => removeChip(chip)}
            aria-label={`Remove ${chip}`}
            className="inline-flex size-5 items-center justify-center rounded-sm text-muted-foreground hover:bg-foreground/10 hover:text-foreground disabled:opacity-50"
            disabled={disabled}
            tabIndex={-1}
          >
            <XIcon className="size-3" />
          </button>
        </span>
      ))}
      {overflow > 0 && (
        <span
          className="inline-flex h-6 cursor-help items-center rounded-sm bg-muted/60 px-2 text-xs font-medium text-muted-foreground"
          title={overflowList}
        >
          +{overflow} more
        </span>
      )}
      <input
        ref={inputRef}
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
        onBlur={handleBlur}
        placeholder={value.length === 0 ? placeholder : ""}
        aria-label={ariaLabel}
        disabled={disabled}
        className="min-w-16 flex-1 bg-transparent text-sm font-medium text-on-surface outline-none placeholder:font-normal placeholder:text-muted-foreground"
        data-slot="text-chip-input-field"
      />
      {value.length > 0 && (
        <button
          type="button"
          onClick={(e) => {
            // Stop the container's mousedown-focus handler from also firing.
            e.stopPropagation();
            clearAll();
          }}
          aria-label={`Clear all ${value.length} ${value.length === 1 ? "entry" : "entries"}`}
          title={`Clear all (${value.length})`}
          disabled={disabled}
          tabIndex={-1}
          className="inline-flex size-5 shrink-0 items-center justify-center rounded-sm text-muted-foreground hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
          data-slot="text-chip-input-clear"
        >
          <XIcon className="size-3.5" />
        </button>
      )}
    </div>
  );
}
