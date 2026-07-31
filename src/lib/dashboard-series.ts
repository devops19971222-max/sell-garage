export const SPARKLINE_DAYS = 14;
export const SPARKLINE_MONTHS = 12;

/** US Eastern — dashboard “today” / month windows (override with DASHBOARD_TIMEZONE). */
export const DASHBOARD_TIMEZONE =
  process.env.DASHBOARD_TIMEZONE?.trim() || "America/New_York";

export type DashboardKpiMetric = {
  label: string;
  value: string;
  href: string;
  sparkline: number[];
  sparkColor: "teal" | "orange" | "amber" | "rose";
  trendPercent: number | null;
  trendLabel: string;
};

type ZonedParts = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
};

function readZonedParts(date: Date, timeZone = DASHBOARD_TIMEZONE): ZonedParts {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const map: Record<string, string> = {};
  for (const part of parts) {
    if (part.type !== "literal") map[part.type] = part.value;
  }

  return {
    year: Number(map.year),
    month: Number(map.month),
    day: Number(map.day),
    hour: Number(map.hour),
    minute: Number(map.minute),
    second: Number(map.second),
  };
}

/**
 * Convert a wall-clock date/time in the dashboard timezone to a UTC Date.
 * Iterates to handle DST transitions correctly.
 */
export function zonedLocalToUtc(
  year: number,
  month: number,
  day: number,
  hour = 0,
  minute = 0,
  second = 0,
  millisecond = 0,
  timeZone = DASHBOARD_TIMEZONE,
): Date {
  const desiredAsUtcMs = Date.UTC(year, month - 1, day, hour, minute, second, millisecond);
  let guessMs = desiredAsUtcMs;

  for (let attempt = 0; attempt < 4; attempt += 1) {
    const parts = readZonedParts(new Date(guessMs), timeZone);
    const wallAsUtcMs = Date.UTC(
      parts.year,
      parts.month - 1,
      parts.day,
      parts.hour,
      parts.minute,
      parts.second,
      0,
    );
    const delta = desiredAsUtcMs - wallAsUtcMs;
    if (delta === 0) break;
    guessMs += delta;
  }

  return new Date(guessMs);
}

export function startOfDay(date: Date, timeZone = DASHBOARD_TIMEZONE) {
  const parts = readZonedParts(date, timeZone);
  return zonedLocalToUtc(parts.year, parts.month, parts.day, 0, 0, 0, 0, timeZone);
}

export function startOfToday(timeZone = DASHBOARD_TIMEZONE) {
  return startOfDay(new Date(), timeZone);
}

export function endOfToday(timeZone = DASHBOARD_TIMEZONE) {
  return addCalendarDays(startOfToday(timeZone), 1, timeZone);
}

/** Add whole calendar days in the dashboard timezone (DST-safe). */
export function addCalendarDays(date: Date, days: number, timeZone = DASHBOARD_TIMEZONE) {
  const parts = readZonedParts(date, timeZone);
  const utcNoon = Date.UTC(parts.year, parts.month - 1, parts.day + days, 12, 0, 0);
  const shifted = readZonedParts(new Date(utcNoon), timeZone);
  return zonedLocalToUtc(shifted.year, shifted.month, shifted.day, 0, 0, 0, 0, timeZone);
}

export function lastNDayStarts(count: number, timeZone = DASHBOARD_TIMEZONE) {
  const today = startOfToday(timeZone);
  const days: Date[] = [];
  for (let index = count - 1; index >= 0; index -= 1) {
    days.push(addCalendarDays(today, -index, timeZone));
  }
  return days;
}

export function monthWindow(monthOffset: number, timeZone = DASHBOARD_TIMEZONE) {
  const now = readZonedParts(new Date(), timeZone);
  const absoluteMonth = now.year * 12 + (now.month - 1) + monthOffset;
  const year = Math.floor(absoluteMonth / 12);
  const month = (absoluteMonth % 12) + 1;
  const start = zonedLocalToUtc(year, month, 1, 0, 0, 0, 0, timeZone);
  const endAbsolute = absoluteMonth + 1;
  const endYear = Math.floor(endAbsolute / 12);
  const endMonth = (endAbsolute % 12) + 1;
  const end = zonedLocalToUtc(endYear, endMonth, 1, 0, 0, 0, 0, timeZone);
  return { start, end };
}

export function isWithinDay(value: Date, dayStart: Date, timeZone = DASHBOARD_TIMEZONE) {
  const dayEnd = addCalendarDays(dayStart, 1, timeZone);
  return value >= dayStart && value < dayEnd;
}

export function countByDay(dates: Date[], dayCount = SPARKLINE_DAYS) {
  const days = lastNDayStarts(dayCount);
  return days.map((day) => dates.filter((date) => isWithinDay(date, day)).length);
}

export function sumByDay(
  items: Array<{ date: Date; amount: number }>,
  dayCount = SPARKLINE_DAYS,
) {
  const days = lastNDayStarts(dayCount);
  return days.map((day) =>
    items
      .filter((item) => isWithinDay(item.date, day))
      .reduce((sum, item) => sum + item.amount, 0),
  );
}

function sparklineMonthWindows(monthCount = SPARKLINE_MONTHS) {
  return Array.from({ length: monthCount }, (_, index) =>
    monthWindow(index - (monthCount - 1)),
  );
}

export function countByMonth(dates: Date[], monthCount = SPARKLINE_MONTHS) {
  return sparklineMonthWindows(monthCount).map(
    ({ start, end }) => dates.filter((date) => date >= start && date < end).length,
  );
}

export function sumByMonth(
  items: Array<{ date: Date; amount: number }>,
  monthCount = SPARKLINE_MONTHS,
) {
  return sparklineMonthWindows(monthCount).map(({ start, end }) =>
    items
      .filter((item) => item.date >= start && item.date < end)
      .reduce((sum, item) => sum + item.amount, 0),
  );
}

export function countInMonth(dates: Date[], monthOffset: number) {
  const { start, end } = monthWindow(monthOffset);
  return dates.filter((date) => date >= start && date < end).length;
}

export function sumInMonth(items: Array<{ date: Date; amount: number }>, monthOffset: number) {
  const { start, end } = monthWindow(monthOffset);
  return items
    .filter((item) => item.date >= start && item.date < end)
    .reduce((sum, item) => sum + item.amount, 0);
}

/**
 * Month-over-month percent change.
 * Returns null when there is no prior baseline (avoids fake +100% from 0 → N).
 */
export function percentChange(current: number, previous: number): number | null {
  if (previous === 0) {
    return null;
  }
  return ((current - previous) / previous) * 100;
}

export function trendLabelFromPercent(percent: number | null) {
  if (percent == null) return "No prior month data";
  if (percent > 0) return "Increased vs last month";
  if (percent < 0) return "Decreased vs last month";
  return "Unchanged vs last month";
}

export function formatKpiInteger(value: number) {
  return new Intl.NumberFormat("en-US").format(value);
}

export function formatKpiCurrency(value: number, currency: string) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatTrendPercent(percent: number | null) {
  if (percent == null) return "—";
  const sign = percent > 0 ? "+" : "";
  return `${sign}${percent.toFixed(2)}%`;
}

export function formatDashboardDate(date: Date, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: DASHBOARD_TIMEZONE,
    ...options,
  }).format(date);
}
