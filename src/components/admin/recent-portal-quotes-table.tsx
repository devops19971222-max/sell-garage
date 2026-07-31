"use client";

import { ColumnHeaderFilter } from "@/components/admin/column-header-filter";
import { ColumnHeaderSort } from "@/components/admin/column-header-sort";
import { formatPortalQuoteDate, portalQuoteStatusLabel } from "@/lib/portal-quote-display";
import { PORTAL_MGMT_PREFIX } from "@/lib/backoffice-sections";
import { formatCurrency } from "@/lib/utils";
import Link from "next/link";
import { useMemo, useState } from "react";

export type RecentPortalQuoteRow = {
  id: string;
  reference: string;
  customerName: string | null;
  projectName: string | null;
  sellingPriceUsd: number | null;
  status: string;
  createdAt: string | Date;
  user: { name: string; email: string } | null;
};

type RecentPortalQuotesTableProps = {
  quotes: RecentPortalQuoteRow[];
  currency: string;
  detailPathPrefix?: string;
};

type SortField = "price" | "date" | null;
type SortDirection = "asc" | "desc";

function statusBadgeClass(status: string) {
  if (status === "ACCEPTED") return "admin-status-badge is-success";
  if (status === "SIGNED") return "admin-status-badge is-accent";
  if (status === "DRAFT" || status === "SENT") return "admin-status-badge is-accent";
  return "admin-status-badge";
}

function compareNullableNumber(
  left: number | null,
  right: number | null,
  direction: SortDirection,
) {
  if (left == null && right == null) return 0;
  if (left == null) return 1;
  if (right == null) return -1;
  return direction === "asc" ? left - right : right - left;
}

function compareDates(left: string | Date, right: string | Date, direction: SortDirection) {
  const leftTime = new Date(left).getTime();
  const rightTime = new Date(right).getTime();
  return direction === "asc" ? leftTime - rightTime : rightTime - leftTime;
}

export function RecentPortalQuotesTable({
  quotes,
  currency,
  detailPathPrefix = `${PORTAL_MGMT_PREFIX}/quotes`,
}: RecentPortalQuotesTableProps) {
  const [statusFilter, setStatusFilter] = useState<string[]>([]);
  const [sortField, setSortField] = useState<SortField>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  const statusOptions = useMemo(
    () => [...new Set(quotes.map((quote) => quote.status))].sort(),
    [quotes],
  );

  const rows = useMemo(() => {
    let next = [...quotes];

    if (statusFilter.length > 0) {
      next = next.filter((quote) => statusFilter.includes(quote.status));
    }

    if (sortField) {
      next.sort((left, right) => {
        if (sortField === "price") {
          return compareNullableNumber(left.sellingPriceUsd, right.sellingPriceUsd, sortDirection);
        }
        return compareDates(left.createdAt, right.createdAt, sortDirection);
      });
    }

    return next;
  }, [quotes, sortDirection, sortField, statusFilter]);

  function toggleSort(field: Exclude<SortField, null>) {
    if (sortField !== field) {
      setSortField(field);
      setSortDirection("asc");
      return;
    }

    if (sortDirection === "asc") {
      setSortDirection("desc");
      return;
    }

    setSortField(null);
    setSortDirection("desc");
  }

  return (
    <div className="admin-table-shell admin-table-shell--nested">
      <div className="overflow-x-auto">
        <table className="admin-data-table admin-data-table--header-filters">
          <thead>
            <tr>
              <th>Reference</th>
              <th>Customer</th>
              <th className="col-filterable">
                <ColumnHeaderFilter
                  label="Status"
                  values={statusFilter}
                  options={statusOptions}
                  onChange={setStatusFilter}
                  formatOption={portalQuoteStatusLabel}
                />
              </th>
              <th className="col-filterable col-numeric text-right">
                <ColumnHeaderSort
                  label="Price"
                  direction={sortField === "price" ? sortDirection : null}
                  onToggle={() => toggleSort("price")}
                />
              </th>
              <th className="col-filterable">
                <ColumnHeaderSort
                  label="Date"
                  direction={sortField === "date" ? sortDirection : null}
                  onToggle={() => toggleSort("date")}
                />
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-8 text-center text-sm text-muted">
                  No quotes match the current filters.
                </td>
              </tr>
            ) : (
              rows.map((quote) => (
                <tr key={quote.id}>
                  <td>
                    <Link
                      href={`${detailPathPrefix}/${quote.id}`}
                      className="font-medium text-accent-lt hover:text-accent"
                    >
                      {quote.reference}
                    </Link>
                  </td>
                  <td>
                    <div className="grid min-w-0 gap-0.5">
                      <span className="truncate font-medium text-paper">
                        {quote.customerName ?? quote.user?.name ?? "—"}
                      </span>
                      {quote.projectName ? (
                        <span className="truncate text-xs text-muted">{quote.projectName}</span>
                      ) : null}
                    </div>
                  </td>
                  <td>
                    <span className={statusBadgeClass(quote.status)}>
                      {portalQuoteStatusLabel(quote.status)}
                    </span>
                  </td>
                  <td className="col-numeric text-right font-medium text-paper">
                    {quote.sellingPriceUsd != null
                      ? formatCurrency(quote.sellingPriceUsd, currency)
                      : "—"}
                  </td>
                  <td className="text-sm text-muted">{formatPortalQuoteDate(quote.createdAt)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
