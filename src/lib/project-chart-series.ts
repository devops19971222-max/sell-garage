import {
  addCalendarDays,
  formatDashboardDate,
  isWithinDay,
  monthWindow,
  startOfDay,
  startOfToday,
} from "@/lib/dashboard-series";

export type ChartPeriod = "day" | "week" | "month";

export type ProjectChartSeries = {
  labels: string[];
  created: number[];
  accepted: number[];
  draft: number[];
};

export type ProjectChartData = Record<ChartPeriod, ProjectChartSeries>;

type DateBucket = {
  start: Date;
  end: Date;
  label: string;
};

const DAY_COUNT = 7;
const WEEK_COUNT = 12;
const MONTH_COUNT = 12;

function formatShortDate(date: Date) {
  return formatDashboardDate(date, { month: "short", day: "numeric" });
}

function formatMonth(date: Date) {
  return formatDashboardDate(date, { month: "short" });
}

function formatWeekLabel(date: Date) {
  return formatDashboardDate(date, { month: "short", day: "numeric" });
}

function isWithinRange(value: Date, start: Date, end: Date) {
  return value >= start && value < end;
}

function buildDayBuckets(): DateBucket[] {
  const today = startOfToday();
  const buckets: DateBucket[] = [];

  for (let index = DAY_COUNT - 1; index >= 0; index -= 1) {
    const start = addCalendarDays(today, -index);
    const end = addCalendarDays(start, 1);
    buckets.push({ start, end, label: formatShortDate(start) });
  }

  return buckets;
}

function buildWeekBuckets(): DateBucket[] {
  const today = startOfToday();
  const buckets: DateBucket[] = [];

  for (let index = WEEK_COUNT - 1; index >= 0; index -= 1) {
    const end = addCalendarDays(today, -index * 7 + 1);
    const start = addCalendarDays(end, -7);
    buckets.push({ start, end, label: formatWeekLabel(start) });
  }

  return buckets;
}

function buildMonthBuckets(): DateBucket[] {
  const buckets: DateBucket[] = [];

  for (let index = MONTH_COUNT - 1; index >= 0; index -= 1) {
    const { start, end } = monthWindow(-index);
    buckets.push({ start, end, label: formatMonth(start) });
  }

  return buckets;
}

function countDatesInBuckets(dates: Date[], buckets: DateBucket[]) {
  return buckets.map(
    (bucket) => dates.filter((date) => isWithinRange(date, bucket.start, bucket.end)).length,
  );
}

function sumItemsInBuckets(
  items: Array<{ date: Date; amount: number }>,
  buckets: DateBucket[],
) {
  return buckets.map((bucket) =>
    items
      .filter((item) => isWithinRange(item.date, bucket.start, bucket.end))
      .reduce((sum, item) => sum + item.amount, 0),
  );
}

export function quoteBenefitUsd(
  sellingPriceUsd: number | null,
  subtotalUsd: number | null,
  marginPercent: number,
) {
  if (sellingPriceUsd == null || sellingPriceUsd <= 0) return 0;
  // Prefer actual gross margin when cost (subtotal) is present.
  if (subtotalUsd != null && Number.isFinite(subtotalUsd)) {
    return sellingPriceUsd - subtotalUsd;
  }
  return sellingPriceUsd * marginPercent;
}

export type BenefitChartSeries = {
  labels: string[];
  benefit: number[];
  amount: number[];
};

export type BenefitChartData = Record<ChartPeriod, BenefitChartSeries>;

export function buildBenefitChartData(
  quotes: Array<{
    acceptedAt: Date | null;
    createdAt: Date;
    sellingPriceUsd: number | null;
    subtotalUsd: number | null;
    status: string;
  }>,
  marginPercent: number,
): BenefitChartData {
  const acceptedQuotes = quotes.filter((quote) => quote.status === "ACCEPTED");
  const eventDate = (quote: { acceptedAt: Date | null; createdAt: Date }) =>
    quote.acceptedAt ?? quote.createdAt;

  const amountItems = acceptedQuotes.map((quote) => ({
    date: eventDate(quote),
    amount: quote.sellingPriceUsd != null ? Number(quote.sellingPriceUsd) : 0,
  }));
  const benefitItems = acceptedQuotes.map((quote) => ({
    date: eventDate(quote),
    amount: quoteBenefitUsd(
      quote.sellingPriceUsd != null ? Number(quote.sellingPriceUsd) : null,
      quote.subtotalUsd != null ? Number(quote.subtotalUsd) : null,
      marginPercent,
    ),
  }));

  const dayBuckets = buildDayBuckets();
  const weekBuckets = buildWeekBuckets();
  const monthBuckets = buildMonthBuckets();

  return {
    day: {
      labels: dayBuckets.map((bucket) => bucket.label),
      benefit: sumItemsInBuckets(benefitItems, dayBuckets),
      amount: sumItemsInBuckets(amountItems, dayBuckets),
    },
    week: {
      labels: weekBuckets.map((bucket) => bucket.label),
      benefit: sumItemsInBuckets(benefitItems, weekBuckets),
      amount: sumItemsInBuckets(amountItems, weekBuckets),
    },
    month: {
      labels: monthBuckets.map((bucket) => bucket.label),
      benefit: sumItemsInBuckets(benefitItems, monthBuckets),
      amount: sumItemsInBuckets(amountItems, monthBuckets),
    },
  };
}

export function buildProjectChartData(
  quotes: Array<{ createdAt: Date; acceptedAt: Date | null; status: string }>,
): ProjectChartData {
  const createdDates = quotes.map((quote) => quote.createdAt);
  const acceptedDates = quotes
    .map((quote) => quote.acceptedAt)
    .filter((value): value is Date => value != null);
  const draftDates = quotes
    .filter((quote) => quote.status === "DRAFT" || quote.status === "SENT")
    .map((quote) => quote.createdAt);

  const dayBuckets = buildDayBuckets();
  const weekBuckets = buildWeekBuckets();
  const monthBuckets = buildMonthBuckets();

  return {
    day: {
      labels: dayBuckets.map((bucket) => bucket.label),
      created: countDatesInBuckets(createdDates, dayBuckets),
      accepted: countDatesInBuckets(acceptedDates, dayBuckets),
      draft: countDatesInBuckets(draftDates, dayBuckets),
    },
    week: {
      labels: weekBuckets.map((bucket) => bucket.label),
      created: countDatesInBuckets(createdDates, weekBuckets),
      accepted: countDatesInBuckets(acceptedDates, weekBuckets),
      draft: countDatesInBuckets(draftDates, weekBuckets),
    },
    month: {
      labels: monthBuckets.map((bucket) => bucket.label),
      created: countDatesInBuckets(createdDates, monthBuckets),
      accepted: countDatesInBuckets(acceptedDates, monthBuckets),
      draft: countDatesInBuckets(draftDates, monthBuckets),
    },
  };
}

export function chartYAxisMax(primary: number[], secondary: number[]) {
  const peak = Math.max(...primary, ...secondary, 0);
  if (peak <= 4) return 4;
  if (peak <= 10) return 10;
  const magnitude = 10 ** Math.floor(Math.log10(peak));
  return Math.ceil(peak / magnitude) * magnitude;
}

export function chartYAxisTicks(max: number, tickCount = 5) {
  if (max <= 0) return [0];
  if (Number.isInteger(max) && max <= tickCount) {
    return Array.from({ length: max + 1 }, (_, index) => max - index);
  }
  const step = max / tickCount;
  const ticks = Array.from({ length: tickCount + 1 }, (_, index) =>
    Math.round(max - step * index),
  );
  return ticks.filter((tick, index) => index === 0 || tick !== ticks[index - 1]);
}

type ChartPoint = { x: number; y: number };

export function seriesToPoints(values: number[], width: number, height: number, max: number) {
  const paddingX = 0;
  const paddingY = 8;
  const plotWidth = width - paddingX * 2;
  const plotHeight = height - paddingY * 2;
  const safeMax = max || 1;

  return values.map((value, index) => {
    const x =
      values.length <= 1 ? plotWidth / 2 : paddingX + (index / (values.length - 1)) * plotWidth;
    const normalized = value / safeMax;
    const y = paddingY + plotHeight - normalized * plotHeight;
    return { x, y };
  });
}

function catmullRomToBezier(points: ChartPoint[]) {
  if (points.length < 2) return "";

  if (points.length === 2) {
    return `M ${points[0].x} ${points[0].y} L ${points[1].x} ${points[1].y}`;
  }

  let path = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;

  for (let index = 0; index < points.length - 1; index += 1) {
    const p0 = points[Math.max(index - 1, 0)];
    const p1 = points[index];
    const p2 = points[index + 1];
    const p3 = points[Math.min(index + 2, points.length - 1)];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    path += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }

  return path;
}

export function buildLinearLinePath(points: ChartPoint[]) {
  if (points.length === 0) return "";
  return points
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`)
    .join(" ");
}

export function buildSmoothLinePath(
  points: ChartPoint[],
  baselineY?: number,
  ceilingY?: number,
) {
  if (points.length < 2) {
    return buildLinearLinePath(points);
  }

  if (baselineY == null && ceilingY == null) {
    return catmullRomToBezier(points);
  }

  const clampY = (value: number) => {
    let next = value;
    if (ceilingY != null) next = Math.max(ceilingY, next);
    if (baselineY != null) next = Math.min(baselineY, next);
    return next;
  };

  let path = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;

  for (let index = 0; index < points.length - 1; index += 1) {
    const p0 = points[Math.max(index - 1, 0)];
    const p1 = points[index];
    const p2 = points[index + 1];
    const p3 = points[Math.min(index + 2, points.length - 1)];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = clampY(p1.y + (p2.y - p0.y) / 6);
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = clampY(p2.y - (p3.y - p1.y) / 6);

    path += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }

  return path;
}

export function buildSmoothAreaPath(points: ChartPoint[], baselineY: number) {
  if (points.length === 0) return "";
  const line = catmullRomToBezier(points);
  const last = points[points.length - 1];
  const first = points[0];
  return `${line} L ${last.x.toFixed(2)} ${baselineY} L ${first.x.toFixed(2)} ${baselineY} Z`;
}

// Re-export for tests
export { isWithinDay, startOfDay };
