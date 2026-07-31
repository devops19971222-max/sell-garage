"use client";

import { AdminCard } from "@/components/admin/admin-card";
import { AdminRowMenu } from "@/components/admin/admin-row-menu";
import {
  AdminTableBlankRows,
  getAdminTableBlankRowCount,
} from "@/components/admin/admin-table-blank-rows";
import { AdminTablePagination } from "@/components/admin/admin-table-pagination";
import { AdminTableScroll } from "@/components/admin/admin-table-scroll";
import { ColumnHeaderSort } from "@/components/admin/column-header-sort";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import {
  compareNullableNumber,
  normalizeQuoteStatus,
  statusClass,
  uniqueSortedQuoteStatuses,
  type SortDirection,
} from "@/components/quotes/quotes-table-helpers";
import type { QuoteListItem } from "@/domain/quote-list";
import { useTablePagination } from "@/hooks/use-table-pagination";
import { PORTAL_MGMT_PREFIX } from "@/lib/backoffice-sections";
import { portalQuoteStatusLabel } from "@/lib/portal-quote-display";
import { formatCurrency } from "@/lib/utils";
import { rejectQuoteAction } from "@/server/quotes/quote.actions";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

type PortalQuoteManagementTableProps = {
  quotes: QuoteListItem[];
};

type SortField = "created" | "spaces" | "price";

function compareDates(left: string | undefined, right: string | undefined, direction: SortDirection) {
  const leftTime = left ? new Date(left).getTime() : Number.NaN;
  const rightTime = right ? new Date(right).getTime() : Number.NaN;
  const safeLeft = Number.isFinite(leftTime) ? leftTime : 0;
  const safeRight = Number.isFinite(rightTime) ? rightTime : 0;
  return direction === "asc" ? safeLeft - safeRight : safeRight - safeLeft;
}

function startOfDay(value: string) {
  const date = new Date(`${value}T00:00:00`);
  return Number.isFinite(date.getTime()) ? date.getTime() : null;
}

function endOfDay(value: string) {
  const date = new Date(`${value}T23:59:59.999`);
  return Number.isFinite(date.getTime()) ? date.getTime() : null;
}

function formatDateRangeLabel(from: string, to: string) {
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

function IconSearch() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden>
      <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="m13.5 13.5 3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function IconFilter() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden>
      <path
        d="M3.5 5.5h13M6 10h8M8.5 14.5h3"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconCalendar() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden>
      <rect x="3" y="4.5" width="14" height="12" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M3 8.5h14M7 2.5v3M13 2.5v3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function PortalQuoteManagementTable({
  quotes: initialQuotes,
}: PortalQuoteManagementTableProps) {
  const router = useRouter();
  const [quotes, setQuotes] = useState(initialQuotes);
  const [search, setSearch] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [dateOpen, setDateOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string[]>([]);
  const [sortField, setSortField] = useState<SortField>("created");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [pendingReject, setPendingReject] = useState<QuoteListItem | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);

  const statusOptions = useMemo(
    () => uniqueSortedQuoteStatuses(quotes.map((quote) => quote.status)),
    [quotes],
  );

  const displayedQuotes = useMemo(() => {
    let next = [...quotes];
    const query = search.trim().toLowerCase();
    const fromMs = dateFrom ? startOfDay(dateFrom) : null;
    const toMs = dateTo ? endOfDay(dateTo) : null;

    if (query) {
      next = next.filter((quote) => {
        const haystack = [
          quote.reference,
          quote.customerName ?? "",
          quote.portalUser?.name ?? "",
          quote.portalUser?.email ?? "",
          quote.productCode,
          quote.structureType,
          portalQuoteStatusLabel(quote.status),
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(query);
      });
    }

    if (fromMs != null) {
      next = next.filter((quote) => {
        if (!quote.createdAt) return false;
        return new Date(quote.createdAt).getTime() >= fromMs;
      });
    }
    if (toMs != null) {
      next = next.filter((quote) => {
        if (!quote.createdAt) return false;
        return new Date(quote.createdAt).getTime() <= toMs;
      });
    }

    if (statusFilter.length > 0) {
      next = next.filter((quote) => statusFilter.includes(normalizeQuoteStatus(quote.status)));
    }

    next.sort((left, right) => {
      if (sortField === "spaces") {
        return compareNullableNumber(left.parkingSpaces, right.parkingSpaces, sortDirection);
      }
      if (sortField === "price") {
        return compareNullableNumber(left.sellingPriceUsd, right.sellingPriceUsd, sortDirection);
      }
      return compareDates(left.createdAt, right.createdAt, sortDirection);
    });

    return next;
  }, [quotes, search, dateFrom, dateTo, statusFilter, sortField, sortDirection]);

  const paginationResetKey = useMemo(
    () =>
      `${sortField}:${sortDirection}:${search}:${dateFrom}:${dateTo}:${statusFilter.join(",")}`,
    [sortField, sortDirection, search, dateFrom, dateTo, statusFilter],
  );

  const {
    page,
    setPage,
    pageSize,
    setPageSize,
    paginatedItems,
    totalItems,
    totalPages,
    rangeStart,
    rangeEnd,
  } = useTablePagination(displayedQuotes, {
    resetKey: paginationResetKey,
  });

  useEffect(() => {
    setQuotes(initialQuotes);
  }, [initialQuotes]);

  useEffect(() => {
    if (!successMessage) return;
    const timeout = window.setTimeout(() => setSuccessMessage(null), 4000);
    return () => window.clearTimeout(timeout);
  }, [successMessage]);

  useEffect(() => {
    function onPointerDown(event: MouseEvent) {
      const target = event.target as Node;
      if (!toolbarRef.current?.contains(target)) {
        setFiltersOpen(false);
        setDateOpen(false);
      }
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, []);

  function toggleSort(field: SortField) {
    if (sortField === field) {
      setSortDirection((current) => (current === "desc" ? "asc" : "desc"));
      return;
    }
    setSortField(field);
    setSortDirection("desc");
  }

  function toggleStatus(value: string) {
    setStatusFilter((current) =>
      current.includes(value) ? current.filter((item) => item !== value) : [...current, value],
    );
  }

  async function confirmReject() {
    if (!pendingReject) return;

    setBusyId(pendingReject.id);
    setError(null);

    const result = await rejectQuoteAction(pendingReject.id);
    if (!result.ok) {
      setError(result.error);
      setBusyId(null);
      setPendingReject(null);
      return;
    }

    const rejectedReference = pendingReject.reference;
    setQuotes((current) =>
      current.map((item) =>
        item.id === pendingReject.id ? { ...item, status: "REJECTED" } : item,
      ),
    );
    setSuccessMessage(`Quote ${rejectedReference} was rejected.`);
    setPendingReject(null);
    setBusyId(null);
    setOpenMenuId(null);
    router.refresh();
  }

  const blankRowCount = getAdminTableBlankRowCount(pageSize, paginatedItems.length);
  const activeFilterCount = statusFilter.length;
  const dateLabel = formatDateRangeLabel(dateFrom, dateTo);
  const isBusy = busyId !== null;
  const detailPathPrefix = `${PORTAL_MGMT_PREFIX}/quotes`;

  if (quotes.length === 0) {
    return (
      <AdminCard className="admin-empty-state">
        <p className="admin-empty-state-title">No portal quotes yet</p>
        <p className="admin-empty-state-copy">
          Quotes created by signed-in portal users will appear here.
        </p>
      </AdminCard>
    );
  }

  return (
    <div className="grid min-w-0 gap-3">
      {successMessage ? (
        <p className="admin-alert admin-alert-success" role="status">
          {successMessage}
        </p>
      ) : null}

      {error ? (
        <p className="admin-alert admin-alert-danger" role="alert">
          {error}
        </p>
      ) : null}

      <ConfirmDialog
        open={pendingReject !== null}
        title="Reject this quote?"
        description={
          pendingReject
            ? `Quote ${pendingReject.reference} will be marked as declined. The portal user will see it as Declined.`
            : undefined
        }
        confirmLabel="Reject"
        cancelLabel="Cancel"
        variant="danger"
        loading={isBusy}
        onConfirm={() => void confirmReject()}
        onCancel={() => {
          if (isBusy) return;
          setPendingReject(null);
        }}
      />

      <AdminCard padding="none" className="admin-list-card login-history-card">
        <div className="admin-table-shell admin-table-shell--nested">
          <div className="login-history-toolbar" ref={toolbarRef}>
            <label className="login-history-search">
              <span className="login-history-search-icon" aria-hidden>
                <IconSearch />
              </span>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search..."
                className="login-history-search-input"
                aria-label="Search portal quotes"
              />
            </label>

            <div className="login-history-toolbar-actions">
              <div className="login-history-popover">
                <button
                  type="button"
                  className={`login-history-tool-btn${filtersOpen || activeFilterCount > 0 ? " is-active" : ""}`}
                  onClick={() => {
                    setFiltersOpen((open) => !open);
                    setDateOpen(false);
                  }}
                  aria-expanded={filtersOpen}
                >
                  <IconFilter />
                  Filters
                  {activeFilterCount > 0 ? (
                    <span className="login-history-tool-count">{activeFilterCount}</span>
                  ) : null}
                </button>
                {filtersOpen ? (
                  <div className="login-history-popover-panel" role="dialog" aria-label="Filters">
                    <div className="login-history-filter-group">
                      <p className="login-history-filter-label">Status</p>
                      <div className="login-history-filter-options">
                        {statusOptions.map((option) => (
                          <label key={option} className="login-history-filter-option">
                            <input
                              type="checkbox"
                              checked={statusFilter.includes(option)}
                              onChange={() => toggleStatus(option)}
                            />
                            <span>{portalQuoteStatusLabel(option)}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                    {activeFilterCount > 0 ? (
                      <button
                        type="button"
                        className="login-history-clear-btn"
                        onClick={() => setStatusFilter([])}
                      >
                        Clear filters
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </div>

              <div className="login-history-popover">
                <button
                  type="button"
                  className={`login-history-tool-btn${dateOpen ? " is-active" : ""}`}
                  onClick={() => {
                    setDateOpen((open) => !open);
                    setFiltersOpen(false);
                  }}
                  aria-expanded={dateOpen}
                >
                  <IconCalendar />
                  <span className="login-history-date-label">{dateLabel}</span>
                </button>
                {dateOpen ? (
                  <div
                    className="login-history-popover-panel login-history-date-panel"
                    role="dialog"
                    aria-label="Date range"
                  >
                    <label className="login-history-date-field">
                      <span>From</span>
                      <input
                        type="date"
                        value={dateFrom}
                        onChange={(event) => setDateFrom(event.target.value)}
                        className="admin-input admin-input-compact"
                      />
                    </label>
                    <label className="login-history-date-field">
                      <span>To</span>
                      <input
                        type="date"
                        value={dateTo}
                        onChange={(event) => setDateTo(event.target.value)}
                        className="admin-input admin-input-compact"
                      />
                    </label>
                    <button
                      type="button"
                      className="login-history-clear-btn"
                      onClick={() => {
                        setDateFrom("");
                        setDateTo("");
                      }}
                    >
                      Clear dates
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
          </div>

          <AdminTableScroll pageSize={pageSize}>
            <table className="admin-data-table w-full min-w-[64rem]">
              <thead>
                <tr>
                  <th className="col-no">#</th>
                  <th>
                    <ColumnHeaderSort
                      label="Created"
                      direction={sortField === "created" ? sortDirection : null}
                      onToggle={() => toggleSort("created")}
                    />
                  </th>
                  <th>Reference</th>
                  <th>Portal user</th>
                  <th>Customer</th>
                  <th>Product</th>
                  <th className="col-numeric">
                    <ColumnHeaderSort
                      label="Spaces"
                      direction={sortField === "spaces" ? sortDirection : null}
                      onToggle={() => toggleSort("spaces")}
                    />
                  </th>
                  <th className="col-numeric">
                    <ColumnHeaderSort
                      label="Selling price"
                      direction={sortField === "price" ? sortDirection : null}
                      onToggle={() => toggleSort("price")}
                    />
                  </th>
                  <th>Status</th>
                  <th className="login-history-actions-col">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {paginatedItems.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="px-5 py-8 text-center text-sm text-muted">
                      No quotes match the current filters.
                    </td>
                  </tr>
                ) : (
                  paginatedItems.map((quote, index) => {
                    const isRejected = normalizeQuoteStatus(quote.status) === "REJECTED";
                    const isRowBusy = busyId === quote.id;

                    return (
                      <tr key={quote.id} className={isRowBusy ? "opacity-50" : undefined}>
                        <td className="col-no">{rangeStart + index}</td>
                        <td>{quote.createdAtLabel ?? "—"}</td>
                        <td>
                          <Link
                            href={`${detailPathPrefix}/${quote.id}`}
                            className="admin-table-link"
                          >
                            {quote.reference}
                          </Link>
                        </td>
                        <td className="min-w-[10rem]">
                          {quote.portalUser ? (
                            <span className="break-words font-medium text-paper">
                              {quote.portalUser.name}
                              {quote.portalUser.blocked ? (
                                <span className="ml-2 admin-status-badge is-danger">BLOCKED</span>
                              ) : null}
                            </span>
                          ) : (
                            <span className="text-muted">—</span>
                          )}
                        </td>
                        <td className="min-w-[10rem]">
                          {quote.customerName?.trim() ? (
                            <span className="break-words font-medium text-paper">
                              {quote.customerName.trim()}
                            </span>
                          ) : (
                            <span className="text-muted">—</span>
                          )}
                        </td>
                        <td className="text-paper-dk">
                          {quote.productCode} · {quote.structureType}
                        </td>
                        <td className="col-numeric text-paper-dk">{quote.parkingSpaces}</td>
                        <td className="col-numeric admin-cell-money">
                          {quote.sellingPriceUsd != null
                            ? formatCurrency(quote.sellingPriceUsd)
                            : "—"}
                        </td>
                        <td>
                          <span className={statusClass(quote.status)}>
                            {portalQuoteStatusLabel(quote.status).toUpperCase()}
                          </span>
                        </td>
                        <td className="login-history-actions-col">
                          <AdminRowMenu
                            open={openMenuId === quote.id}
                            onOpenChange={(open) => setOpenMenuId(open ? quote.id : null)}
                            label={`Actions for ${quote.reference}`}
                            disabled={isBusy}
                            estimatedHeight={88}
                          >
                            <Link
                              href={`${detailPathPrefix}/${quote.id}`}
                              role="menuitem"
                              onClick={() => setOpenMenuId(null)}
                            >
                              View quote
                            </Link>
                            <button
                              type="button"
                              role="menuitem"
                              className="is-reject"
                              disabled={isBusy || isRejected}
                              onClick={() => {
                                setOpenMenuId(null);
                                setPendingReject(quote);
                              }}
                            >
                              {isRejected ? "Rejected" : "Reject"}
                            </button>
                          </AdminRowMenu>
                        </td>
                      </tr>
                    );
                  })
                )}
                <AdminTableBlankRows count={blankRowCount} columnCount={10} />
              </tbody>
            </table>
          </AdminTableScroll>

          <AdminTablePagination
            page={page}
            totalPages={totalPages}
            pageSize={pageSize}
            totalItems={totalItems}
            rangeStart={rangeStart}
            rangeEnd={rangeEnd}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
          />
        </div>
      </AdminCard>
    </div>
  );
}
