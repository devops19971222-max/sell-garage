export type PortalPaymentSummaryInput = {
  status: string;
  reviewable: boolean;
  amountUsd: number;
  occurredAt: string;
};

export type PortalPaymentSummaryTrend = {
  percent: number | null;
  direction: "up" | "down" | "flat";
};

export type PortalPaymentSummary = {
  totalPayments: number;
  succeededPayments: number;
  awaitingReview: number;
  paidVolumeUsd: number;
  successRate: number;
  totalTrend: PortalPaymentSummaryTrend;
  successTrend: PortalPaymentSummaryTrend;
  awaitingTrend: PortalPaymentSummaryTrend;
  volumeTrend: PortalPaymentSummaryTrend;
};

const DAY_MS = 24 * 60 * 60 * 1000;
const WINDOW_DAYS = 30;

function isSucceeded(row: PortalPaymentSummaryInput) {
  return row.status.toUpperCase() === "SUCCEEDED";
}

function countInRange(
  rows: PortalPaymentSummaryInput[],
  startMs: number,
  endMs: number,
  predicate?: (row: PortalPaymentSummaryInput) => boolean,
) {
  return rows.reduce((count, row) => {
    const time = new Date(row.occurredAt).getTime();
    if (!Number.isFinite(time) || time < startMs || time >= endMs) return count;
    if (predicate && !predicate(row)) return count;
    return count + 1;
  }, 0);
}

function sumInRange(
  rows: PortalPaymentSummaryInput[],
  startMs: number,
  endMs: number,
  predicate?: (row: PortalPaymentSummaryInput) => boolean,
) {
  return rows.reduce((sum, row) => {
    const time = new Date(row.occurredAt).getTime();
    if (!Number.isFinite(time) || time < startMs || time >= endMs) return sum;
    if (predicate && !predicate(row)) return sum;
    return sum + row.amountUsd;
  }, 0);
}

function trendFromCounts(current: number, previous: number): PortalPaymentSummaryTrend {
  if (previous === 0) {
    if (current === 0) return { percent: null, direction: "flat" };
    return { percent: 100, direction: "up" };
  }

  const percent = ((current - previous) / previous) * 100;
  if (Math.abs(percent) < 0.05) return { percent: 0, direction: "flat" };
  return {
    percent,
    direction: percent > 0 ? "up" : "down",
  };
}

export function buildPortalPaymentSummary(
  rows: PortalPaymentSummaryInput[],
  now = new Date(),
): PortalPaymentSummary {
  const endMs = now.getTime();
  const currentStartMs = endMs - WINDOW_DAYS * DAY_MS;
  const previousStartMs = currentStartMs - WINDOW_DAYS * DAY_MS;

  const totalPayments = rows.length;
  const succeededPayments = rows.filter(isSucceeded).length;
  const awaitingReview = rows.filter((row) => row.reviewable).length;
  const paidVolumeUsd = rows
    .filter(isSucceeded)
    .reduce((sum, row) => sum + row.amountUsd, 0);

  const currentTotal = countInRange(rows, currentStartMs, endMs);
  const currentSuccess = countInRange(rows, currentStartMs, endMs, isSucceeded);
  const currentAwaiting = countInRange(rows, currentStartMs, endMs, (row) => row.reviewable);
  const currentVolume = sumInRange(rows, currentStartMs, endMs, isSucceeded);

  const previousTotal = countInRange(rows, previousStartMs, currentStartMs);
  const previousSuccess = countInRange(rows, previousStartMs, currentStartMs, isSucceeded);
  const previousAwaiting = countInRange(
    rows,
    previousStartMs,
    currentStartMs,
    (row) => row.reviewable,
  );
  const previousVolume = sumInRange(rows, previousStartMs, currentStartMs, isSucceeded);

  const successRate = totalPayments === 0 ? 0 : (succeededPayments / totalPayments) * 100;

  return {
    totalPayments,
    succeededPayments,
    awaitingReview,
    paidVolumeUsd,
    successRate,
    totalTrend: trendFromCounts(currentTotal, previousTotal),
    successTrend: trendFromCounts(currentSuccess, previousSuccess),
    awaitingTrend: trendFromCounts(currentAwaiting, previousAwaiting),
    volumeTrend: trendFromCounts(currentVolume, previousVolume),
  };
}

export function formatPortalPaymentTrend(trend: PortalPaymentSummaryTrend) {
  if (trend.percent == null) return "—";
  return `${Math.abs(trend.percent).toFixed(1)}%`;
}
