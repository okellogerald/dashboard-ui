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

/** Reactive `(date) => "25 MAY 2026"` formatter. */
export function useFormatDate() {
  return useFormatDateBase({ storageKey: STORAGE_KEY });
}

/** Reactive `(date) => "25 MAY 2026, 02:30 PM"` formatter. */
export function useFormatDateTime() {
  return useFormatDateTimeBase({ storageKey: STORAGE_KEY });
}

/** Reactive `(date) => "25 MAY 2026, 02:30:45 PM"` — for audit rows. */
export function useFormatDateTimeWithSeconds() {
  return useFormatDateTimeWithSecondsBase({ storageKey: STORAGE_KEY });
}

/** Reactive `(date) => "02:30 PM"`. */
export function useFormatTime() {
  return useFormatTimeBase({ storageKey: STORAGE_KEY });
}
