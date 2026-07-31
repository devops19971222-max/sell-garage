import type { PortalInquiryMessageListRow } from "@/components/portal/portal-inquiry-types";
import {
  getPortalInquiryMessageItemStatus,
  portalInquiryStatusLabel,
} from "@/components/portal/portal-inquiry-types";

export type SortDirection = "asc" | "desc";

export const STATUS_FILTER_OPTIONS = ["new", "read", "responded"] as const;

export type InquiryMessageFilters = {
  search: string;
  statusFilter: string[];
  subjectFilter: string[];
  dateFrom: string;
  dateTo: string;
  sortDirection: SortDirection | null;
};

export function formatDateTime(value: Date | string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(typeof value === "string" ? new Date(value) : value);
}

export function compareDates(left: string, right: string, direction: SortDirection) {
  const leftTime = new Date(left).getTime();
  const rightTime = new Date(right).getTime();
  return direction === "asc" ? leftTime - rightTime : rightTime - leftTime;
}

export function startOfDay(value: string) {
  const date = new Date(`${value}T00:00:00`);
  return Number.isFinite(date.getTime()) ? date.getTime() : null;
}

export function endOfDay(value: string) {
  const date = new Date(`${value}T23:59:59.999`);
  return Number.isFinite(date.getTime()) ? date.getTime() : null;
}

export function formatDateRangeLabel(from: string, to: string) {
  if (!from && !to) return "All dates";
  const formatter = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  if (from && to) {
    return `${formatter.format(new Date(`${from}T12:00:00`))} – ${formatter.format(new Date(`${to}T12:00:00`))}`;
  }
  if (from) return `From ${formatter.format(new Date(`${from}T12:00:00`))}`;
  return `Until ${formatter.format(new Date(`${to}T12:00:00`))}`;
}

function messageMatchesStatusFilter(
  row: PortalInquiryMessageListRow,
  statusFilter: string[],
): boolean {
  if (statusFilter.length === 0) return true;
  const status = getPortalInquiryMessageItemStatus(row);
  if (status === "support") {
    return statusFilter.includes("responded");
  }
  return statusFilter.includes(status);
}

function messageMatchesSearch(row: PortalInquiryMessageListRow, query: string): boolean {
  if (!query) return true;
  const displayName =
    row.senderRole === "USER" ? row.senderName?.trim() || row.name : "NextSpan Support";
  const status = getPortalInquiryMessageItemStatus(row);
  const haystack = [
    displayName,
    row.name,
    row.company,
    row.email,
    row.phone,
    row.subject,
    row.body,
    portalInquiryStatusLabel(status),
  ]
    .join(" ")
    .toLowerCase();
  return haystack.includes(query);
}

export function filterAndSortInquiryMessages(
  rows: PortalInquiryMessageListRow[],
  filters: InquiryMessageFilters,
) {
  const query = filters.search.trim().toLowerCase();
  const fromMs = filters.dateFrom ? startOfDay(filters.dateFrom) : null;
  const toMs = filters.dateTo ? endOfDay(filters.dateTo) : null;
  let next = [...rows];

  if (query) {
    next = next.filter((row) => messageMatchesSearch(row, query));
  }

  if (fromMs != null) {
    next = next.filter((row) => new Date(row.createdAt).getTime() >= fromMs);
  }
  if (toMs != null) {
    next = next.filter((row) => new Date(row.createdAt).getTime() <= toMs);
  }

  if (filters.statusFilter.length > 0) {
    next = next.filter((row) => messageMatchesStatusFilter(row, filters.statusFilter));
  }

  if (filters.subjectFilter.length > 0) {
    next = next.filter((row) => filters.subjectFilter.includes(row.subject));
  }

  if (filters.sortDirection) {
    next.sort((left, right) =>
      compareDates(left.createdAt, right.createdAt, filters.sortDirection!),
    );
  }

  return next;
}

export function truncateMessagePreview(body: string, maxLength = 120) {
  const trimmed = body.trim();
  if (trimmed.length <= maxLength) return trimmed;
  return `${trimmed.slice(0, maxLength - 1)}…`;
}
