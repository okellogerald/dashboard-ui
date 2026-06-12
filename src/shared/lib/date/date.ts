import { startOfDayInTimezone } from "@temboplus/frontend-core";
import {
  differenceInCalendarDays,
  endOfMonth,
  format,
  parseISO,
  startOfDay,
  startOfMonth,
  subDays,
  subMonths,
} from "date-fns";

const HH_MM_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

export type ResolvedDateRange = {
  start: Date;
  end: Date;
};

export function parseDateInput(value?: string | null) {
  if (!value) {
    return null;
  }

  const parsed = parseISO(value);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  return startOfDay(parsed);
}

export function toDateInputValue(date: Date) {
  return format(startOfDay(date), "yyyy-MM-dd");
}

export function formatDateLabel(date: Date | string) {
  const resolved = typeof date === "string" ? parseDateInput(date) : startOfDay(date);

  return resolved ? format(resolved, "dd MMM yyyy").toUpperCase() : "—";
}

export function formatDateTimeLabel(date: Date | string) {
  const resolved = typeof date === "string" ? new Date(date) : date;

  return format(resolved, "dd MMM yyyy, HH:mm:ss").toUpperCase();
}

export function inclusiveDayCount(start: Date, end: Date) {
  return differenceInCalendarDays(startOfDay(end), startOfDay(start)) + 1;
}

export function lastNDaysRange(days: number): ResolvedDateRange {
  const end = startOfDay(new Date());
  return {
    start: subDays(end, days - 1),
    end,
  };
}

export function statementDefaultRange() {
  return lastNDaysRange(30);
}

export function thisMonthRange(): ResolvedDateRange {
  const today = startOfDay(new Date());
  return {
    start: startOfMonth(today),
    end: today,
  };
}

export function lastMonthRange(): ResolvedDateRange {
  const previousMonth = subMonths(startOfDay(new Date()), 1);
  return {
    start: startOfMonth(previousMonth),
    end: startOfDay(endOfMonth(previousMonth)),
  };
}

export function resolveHistoryDateRange(
  startDate?: string | null,
  endDate?: string | null,
): ResolvedDateRange {
  const start = parseDateInput(startDate);
  const end = parseDateInput(endDate);

  if (!start && !end) {
    return lastNDaysRange(7);
  }

  if (start && end) {
    return { start, end };
  }

  if (start) {
    return { start, end: startOfDay(new Date()) };
  }

  if (end) {
    return { start: end, end };
  }

  return lastNDaysRange(7);
}

export function rangeLabel(range: ResolvedDateRange) {
  return `${formatDateLabel(range.start)} - ${formatDateLabel(range.end)}`;
}

/**
 * Combine a calendar day with a wall-clock `HH:MM` in the given timezone
 * and return the absolute UTC instant. Falls back to start-of-day in
 * timezone for malformed time input — the consumer should validate
 * first if they want different behavior.
 *
 * Implemented by anchoring at `startOfDayInTimezone(date, tz)` and
 * adding the wall-clock offset in milliseconds. This is DST-safe within
 * a single day because the anchor instant already absorbs the offset.
 */
export function combineDateTimeInTimezone(date: Date, time: string, timezone: string): Date {
  const start = startOfDayInTimezone(date, timezone);
  const match = HH_MM_PATTERN.exec(time);
  if (!match) {
    return start;
  }
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  return new Date(start.getTime() + (hours * 60 + minutes) * 60_000);
}
