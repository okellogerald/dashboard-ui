/**
 * Dashboard-side wrappers around the shared timezone hooks in
 * `@temboplus/frontend-react-core/timezone`. Every consumer (history
 * tables, statement views, transaction details, download flows) should
 * import from here so the storage key stays consistent and a future swap
 * to a backend-backed user-preferences source only happens once.
 *
 * `STORAGE_KEY` is dashboard-scoped — Afloat uses its own, so a user
 * logged into both products in the same browser doesn't get cross-talk.
 */

import {
  useFormatDate as useFormatDateBase,
  useFormatDateTime as useFormatDateTimeBase,
  useFormatDateTimeWithSeconds as useFormatDateTimeWithSecondsBase,
  useFormatTime as useFormatTimeBase,
  useTimezone as useTimezoneBase,
  useTimezoneDate as useTimezoneDateBase,
} from "@temboplus/frontend-react-core/timezone";

const STORAGE_KEY = "temboplus-dashboard.timezone";

/**
 * Read/write the user's persisted timezone preference. Returns
 * `[timezone, setTimezone]`. On first paint (and SSR) returns the
 * default; rehydrates from localStorage after mount.
 */
export function useTimezone() {
  return useTimezoneBase({ storageKey: STORAGE_KEY });
}

/**
 * Boundary helpers bound to the current timezone preference — useful
 * when range pickers need to emit UTC instants for `startOfDay` / `endOfDay`
 * in the user's wall-clock zone.
 */
export function useTimezoneDate() {
  return useTimezoneDateBase({ storageKey: STORAGE_KEY });
}

/**
 * SDK-serialised data reaches the UI with timestamps as ISO strings; raw
 * Date objects come from in-memory state. Each formatter accepts either,
 * so call sites don't have to repeat `new Date(...)` wrapping.
 */
type DateLike = Date | string;

function liftToDateLike(format: (date: Date) => string) {
  return (value: DateLike) => format(typeof value === "string" ? new Date(value) : value);
}

/** Reactive `(date) => "25 May 2026"` formatter. */
export function useFormatDate() {
  return liftToDateLike(useFormatDateBase({ storageKey: STORAGE_KEY }));
}

/**
 * Reactive `(date) => "25 May 2026, 14:30"` formatter. Prefer
 * `useFormatDateTimeWithSeconds` for transaction rows — seconds
 * disambiguate same-minute events and match the report-side rendering.
 */
export function useFormatDateTime() {
  return liftToDateLike(useFormatDateTimeBase({ storageKey: STORAGE_KEY }));
}

/**
 * Reactive `(date) => "25 May 2026, 14:30:45"` formatter. Default for
 * transaction-y rows and details views.
 */
export function useFormatDateTimeWithSeconds() {
  return liftToDateLike(useFormatDateTimeWithSecondsBase({ storageKey: STORAGE_KEY }));
}

/** Reactive `(date) => "14:30"`. */
export function useFormatTime() {
  return liftToDateLike(useFormatTimeBase({ storageKey: STORAGE_KEY }));
}

export type { TimezoneGroup, TimezoneOption } from "@temboplus/frontend-core";
// Re-export library types/values consumed by the picker UI so the
// rest of the app keeps its single-import-site pattern.
export { TIMEZONE_OPTIONS } from "@temboplus/frontend-core";
