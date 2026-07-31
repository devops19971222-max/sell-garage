export type PortalLoginSummaryInput = {
  success: boolean;
  reason: string | null;
  createdAt: string;
};

export type PortalLoginSummaryTrend = {
  percent: number | null;
  direction: "up" | "down" | "flat";
};

export type PortalLoginSummary = {
  totalAttempts: number;
  successfulLogins: number;
  failedLogins: number;
  unverifiedEmails: number;
  successRate: number;
  failureRate: number;
  totalTrend: PortalLoginSummaryTrend;
  successTrend: PortalLoginSummaryTrend;
  failedTrend: PortalLoginSummaryTrend;
};

const DAY_MS = 24 * 60 * 60 * 1000;
const WINDOW_DAYS = 30;

function countInRange(
  rows: PortalLoginSummaryInput[],
  startMs: number,
  endMs: number,
  predicate?: (row: PortalLoginSummaryInput) => boolean,
) {
  return rows.reduce((count, row) => {
    const time = new Date(row.createdAt).getTime();
    if (!Number.isFinite(time) || time < startMs || time >= endMs) return count;
    if (predicate && !predicate(row)) return count;
    return count + 1;
  }, 0);
}

function trendFromCounts(current: number, previous: number): PortalLoginSummaryTrend {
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

export function buildPortalLoginSummary(
  rows: PortalLoginSummaryInput[],
  now = new Date(),
): PortalLoginSummary {
  const endMs = now.getTime();
  const currentStartMs = endMs - WINDOW_DAYS * DAY_MS;
  const previousStartMs = currentStartMs - WINDOW_DAYS * DAY_MS;

  const totalAttempts = rows.length;
  const successfulLogins = rows.filter((row) => row.success).length;
  const failedLogins = totalAttempts - successfulLogins;
  const unverifiedEmails = rows.filter(
    (row) => !row.success && row.reason === "unverified",
  ).length;

  const currentTotal = countInRange(rows, currentStartMs, endMs);
  const currentSuccess = countInRange(rows, currentStartMs, endMs, (row) => row.success);
  const currentFailed = countInRange(rows, currentStartMs, endMs, (row) => !row.success);
  const previousTotal = countInRange(rows, previousStartMs, currentStartMs);
  const previousSuccess = countInRange(
    rows,
    previousStartMs,
    currentStartMs,
    (row) => row.success,
  );
  const previousFailed = countInRange(
    rows,
    previousStartMs,
    currentStartMs,
    (row) => !row.success,
  );

  const successRate = totalAttempts === 0 ? 0 : (successfulLogins / totalAttempts) * 100;
  const failureRate = totalAttempts === 0 ? 0 : (failedLogins / totalAttempts) * 100;

  return {
    totalAttempts,
    successfulLogins,
    failedLogins,
    unverifiedEmails,
    successRate,
    failureRate,
    totalTrend: trendFromCounts(currentTotal, previousTotal),
    successTrend: trendFromCounts(currentSuccess, previousSuccess),
    failedTrend: trendFromCounts(currentFailed, previousFailed),
  };
}

export function formatPortalLoginTrend(trend: PortalLoginSummaryTrend) {
  if (trend.percent == null) return "—";
  return `${Math.abs(trend.percent).toFixed(1)}%`;
}
