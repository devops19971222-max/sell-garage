import { portalQuoteStatusLabel } from "@/lib/portal-quote-display";

export type SortField = "spaces" | "price" | null;
export type SortDirection = "asc" | "desc";

/** Legacy SENT is treated the same as DRAFT in filters and labels. */
export function normalizeQuoteStatus(status: string) {
  return status === "SENT" ? "DRAFT" : status;
}

export function statusClass(status: string) {
  const normalized = normalizeQuoteStatus(status).toLowerCase();
  if (
    normalized.includes("approv") ||
    normalized.includes("won") ||
    normalized.includes("complete") ||
    normalized.includes("accept")
  ) {
    return "admin-status-badge is-success";
  }
  if (
    normalized === "draft" ||
    normalized.includes("pending") ||
    normalized.includes("review")
  ) {
    return "admin-status-badge is-accent";
  }
  return "admin-status-badge";
}

export function compareNullableNumber(
  left: number | null,
  right: number | null,
  direction: SortDirection,
) {
  if (left == null && right == null) return 0;
  if (left == null) return 1;
  if (right == null) return -1;
  return direction === "asc" ? left - right : right - left;
}

export function uniqueSortedQuoteStatuses(statuses: string[]) {
  return [...new Set(statuses.map(normalizeQuoteStatus))].sort((left, right) =>
    portalQuoteStatusLabel(left).localeCompare(portalQuoteStatusLabel(right)),
  );
}
