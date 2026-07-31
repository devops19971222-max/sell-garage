export type PortalUserSummaryInput = {
  verified: boolean;
  blocked: boolean;
  createdAt: string;
};

export type PortalUserSummaryTrend = {
  percent: number | null;
  direction: "up" | "down" | "flat";
};

export type PortalUserSummary = {
  totalUsers: number;
  verifiedUsers: number;
  unverifiedUsers: number;
  blockedUsers: number;
  verifiedRate: number;
  totalTrend: PortalUserSummaryTrend;
  verifiedTrend: PortalUserSummaryTrend;
  unverifiedTrend: PortalUserSummaryTrend;
  blockedTrend: PortalUserSummaryTrend;
};

const DAY_MS = 24 * 60 * 60 * 1000;
const WINDOW_DAYS = 30;

function countInRange(
  rows: PortalUserSummaryInput[],
  startMs: number,
  endMs: number,
  predicate?: (row: PortalUserSummaryInput) => boolean,
) {
  return rows.reduce((count, row) => {
    const time = new Date(row.createdAt).getTime();
    if (!Number.isFinite(time) || time < startMs || time >= endMs) return count;
    if (predicate && !predicate(row)) return count;
    return count + 1;
  }, 0);
}

function trendFromCounts(current: number, previous: number): PortalUserSummaryTrend {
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

export function buildPortalUserSummary(
  rows: PortalUserSummaryInput[],
  now = new Date(),
): PortalUserSummary {
  const endMs = now.getTime();
  const currentStartMs = endMs - WINDOW_DAYS * DAY_MS;
  const previousStartMs = currentStartMs - WINDOW_DAYS * DAY_MS;

  const totalUsers = rows.length;
  const verifiedUsers = rows.filter((row) => row.verified).length;
  const unverifiedUsers = totalUsers - verifiedUsers;
  const blockedUsers = rows.filter((row) => row.blocked).length;

  const currentTotal = countInRange(rows, currentStartMs, endMs);
  const currentVerified = countInRange(rows, currentStartMs, endMs, (row) => row.verified);
  const currentUnverified = countInRange(rows, currentStartMs, endMs, (row) => !row.verified);
  const currentBlocked = countInRange(rows, currentStartMs, endMs, (row) => row.blocked);

  const previousTotal = countInRange(rows, previousStartMs, currentStartMs);
  const previousVerified = countInRange(
    rows,
    previousStartMs,
    currentStartMs,
    (row) => row.verified,
  );
  const previousUnverified = countInRange(
    rows,
    previousStartMs,
    currentStartMs,
    (row) => !row.verified,
  );
  const previousBlocked = countInRange(rows, previousStartMs, currentStartMs, (row) => row.blocked);

  const verifiedRate = totalUsers === 0 ? 0 : (verifiedUsers / totalUsers) * 100;

  return {
    totalUsers,
    verifiedUsers,
    unverifiedUsers,
    blockedUsers,
    verifiedRate,
    totalTrend: trendFromCounts(currentTotal, previousTotal),
    verifiedTrend: trendFromCounts(currentVerified, previousVerified),
    unverifiedTrend: trendFromCounts(currentUnverified, previousUnverified),
    blockedTrend: trendFromCounts(currentBlocked, previousBlocked),
  };
}

export function formatPortalUserTrend(trend: PortalUserSummaryTrend) {
  if (trend.percent == null) return "—";
  return `${Math.abs(trend.percent).toFixed(1)}%`;
}
