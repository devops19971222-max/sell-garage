export type PortalInquirySummaryInput = {
  inquiryId: string;
  read: boolean;
  responded: boolean;
  createdAt: string;
};

export type PortalInquirySummaryTrend = {
  percent: number | null;
  direction: "up" | "down" | "flat";
};

export type PortalInquirySummary = {
  totalInquiries: number;
  newInquiries: number;
  readInquiries: number;
  respondedInquiries: number;
  responseRate: number;
  totalTrend: PortalInquirySummaryTrend;
  newTrend: PortalInquirySummaryTrend;
  readTrend: PortalInquirySummaryTrend;
  respondedTrend: PortalInquirySummaryTrend;
};

const DAY_MS = 24 * 60 * 60 * 1000;
const WINDOW_DAYS = 30;

type InquiryStatus = "new" | "read" | "responded";

function inquiryStatus(row: PortalInquirySummaryInput): InquiryStatus {
  if (row.responded) return "responded";
  if (row.read) return "read";
  return "new";
}

function uniqueInquiries(rows: PortalInquirySummaryInput[]) {
  const byId = new Map<string, PortalInquirySummaryInput>();
  for (const row of rows) {
    if (!byId.has(row.inquiryId)) {
      byId.set(row.inquiryId, row);
    }
  }
  return [...byId.values()];
}

function countInRange(
  rows: PortalInquirySummaryInput[],
  startMs: number,
  endMs: number,
  predicate?: (row: PortalInquirySummaryInput) => boolean,
) {
  return rows.reduce((count, row) => {
    const time = new Date(row.createdAt).getTime();
    if (!Number.isFinite(time) || time < startMs || time >= endMs) return count;
    if (predicate && !predicate(row)) return count;
    return count + 1;
  }, 0);
}

function trendFromCounts(current: number, previous: number): PortalInquirySummaryTrend {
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

export function buildPortalInquirySummary(
  rows: PortalInquirySummaryInput[],
  now = new Date(),
): PortalInquirySummary {
  const inquiries = uniqueInquiries(rows);
  const endMs = now.getTime();
  const currentStartMs = endMs - WINDOW_DAYS * DAY_MS;
  const previousStartMs = currentStartMs - WINDOW_DAYS * DAY_MS;

  const totalInquiries = inquiries.length;
  const newInquiries = inquiries.filter((row) => inquiryStatus(row) === "new").length;
  const readInquiries = inquiries.filter((row) => inquiryStatus(row) === "read").length;
  const respondedInquiries = inquiries.filter((row) => inquiryStatus(row) === "responded").length;

  const currentTotal = countInRange(inquiries, currentStartMs, endMs);
  const currentNew = countInRange(
    inquiries,
    currentStartMs,
    endMs,
    (row) => inquiryStatus(row) === "new",
  );
  const currentRead = countInRange(
    inquiries,
    currentStartMs,
    endMs,
    (row) => inquiryStatus(row) === "read",
  );
  const currentResponded = countInRange(
    inquiries,
    currentStartMs,
    endMs,
    (row) => inquiryStatus(row) === "responded",
  );

  const previousTotal = countInRange(inquiries, previousStartMs, currentStartMs);
  const previousNew = countInRange(
    inquiries,
    previousStartMs,
    currentStartMs,
    (row) => inquiryStatus(row) === "new",
  );
  const previousRead = countInRange(
    inquiries,
    previousStartMs,
    currentStartMs,
    (row) => inquiryStatus(row) === "read",
  );
  const previousResponded = countInRange(
    inquiries,
    previousStartMs,
    currentStartMs,
    (row) => inquiryStatus(row) === "responded",
  );

  const responseRate = totalInquiries === 0 ? 0 : (respondedInquiries / totalInquiries) * 100;

  return {
    totalInquiries,
    newInquiries,
    readInquiries,
    respondedInquiries,
    responseRate,
    totalTrend: trendFromCounts(currentTotal, previousTotal),
    newTrend: trendFromCounts(currentNew, previousNew),
    readTrend: trendFromCounts(currentRead, previousRead),
    respondedTrend: trendFromCounts(currentResponded, previousResponded),
  };
}

export function formatPortalInquiryTrend(trend: PortalInquirySummaryTrend) {
  if (trend.percent == null) return "—";
  return `${Math.abs(trend.percent).toFixed(1)}%`;
}
