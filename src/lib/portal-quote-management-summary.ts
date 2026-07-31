import { normalizeQuoteStatus } from "@/components/quotes/quotes-table-helpers";

export type PortalQuoteManagementSummaryInput = {
  status: string;
  createdAt: string;
};

export type PortalQuoteManagementSummaryTrend = {
  percent: number | null;
  direction: "up" | "down" | "flat";
};

export type PortalQuoteManagementSummary = {
  totalQuotes: number;
  proposals: number;
  signed: number;
  accepted: number;
  proposalRate: number;
  totalTrend: PortalQuoteManagementSummaryTrend;
  proposalTrend: PortalQuoteManagementSummaryTrend;
  signedTrend: PortalQuoteManagementSummaryTrend;
  acceptedTrend: PortalQuoteManagementSummaryTrend;
};

const DAY_MS = 24 * 60 * 60 * 1000;
const WINDOW_DAYS = 30;

function isProposal(status: string) {
  const normalized = normalizeQuoteStatus(status);
  return normalized === "DRAFT";
}

function isSigned(status: string) {
  return normalizeQuoteStatus(status) === "SIGNED";
}

function isAccepted(status: string) {
  return normalizeQuoteStatus(status) === "ACCEPTED";
}

function countInRange(
  rows: PortalQuoteManagementSummaryInput[],
  startMs: number,
  endMs: number,
  predicate?: (row: PortalQuoteManagementSummaryInput) => boolean,
) {
  return rows.reduce((count, row) => {
    const time = new Date(row.createdAt).getTime();
    if (!Number.isFinite(time) || time < startMs || time >= endMs) return count;
    if (predicate && !predicate(row)) return count;
    return count + 1;
  }, 0);
}

function trendFromCounts(
  current: number,
  previous: number,
): PortalQuoteManagementSummaryTrend {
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

export function buildPortalQuoteManagementSummary(
  rows: PortalQuoteManagementSummaryInput[],
  now = new Date(),
): PortalQuoteManagementSummary {
  const endMs = now.getTime();
  const currentStartMs = endMs - WINDOW_DAYS * DAY_MS;
  const previousStartMs = currentStartMs - WINDOW_DAYS * DAY_MS;

  const totalQuotes = rows.length;
  const proposals = rows.filter((row) => isProposal(row.status)).length;
  const signed = rows.filter((row) => isSigned(row.status)).length;
  const accepted = rows.filter((row) => isAccepted(row.status)).length;

  const currentTotal = countInRange(rows, currentStartMs, endMs);
  const currentProposals = countInRange(rows, currentStartMs, endMs, (row) =>
    isProposal(row.status),
  );
  const currentSigned = countInRange(rows, currentStartMs, endMs, (row) => isSigned(row.status));
  const currentAccepted = countInRange(rows, currentStartMs, endMs, (row) =>
    isAccepted(row.status),
  );

  const previousTotal = countInRange(rows, previousStartMs, currentStartMs);
  const previousProposals = countInRange(rows, previousStartMs, currentStartMs, (row) =>
    isProposal(row.status),
  );
  const previousSigned = countInRange(rows, previousStartMs, currentStartMs, (row) =>
    isSigned(row.status),
  );
  const previousAccepted = countInRange(rows, previousStartMs, currentStartMs, (row) =>
    isAccepted(row.status),
  );

  const proposalRate = totalQuotes === 0 ? 0 : (proposals / totalQuotes) * 100;

  return {
    totalQuotes,
    proposals,
    signed,
    accepted,
    proposalRate,
    totalTrend: trendFromCounts(currentTotal, previousTotal),
    proposalTrend: trendFromCounts(currentProposals, previousProposals),
    signedTrend: trendFromCounts(currentSigned, previousSigned),
    acceptedTrend: trendFromCounts(currentAccepted, previousAccepted),
  };
}

export function formatPortalQuoteManagementTrend(trend: PortalQuoteManagementSummaryTrend) {
  if (trend.percent == null) return "—";
  return `${Math.abs(trend.percent).toFixed(1)}%`;
}
