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
import { PORTAL_MGMT_PREFIX } from "@/lib/backoffice-sections";
import { formatCurrency } from "@/lib/utils";
import { useTablePagination } from "@/hooks/use-table-pagination";
import {
  approveManualPaymentAction,
  rejectManualPaymentAction,
} from "@/server/payments/payment.actions";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

export type PortalPaymentHistoryRow = {
  id: string;
  quoteId: string;
  quoteReference: string;
  portalUserName: string | null;
  portalUserEmail: string | null;
  customerLabel: string;
  amountUsd: number;
  status: string;
  statusLabel: string;
  method: string | null;
  methodLabel: string;
  reviewable: boolean;
  occurredAt: string;
  occurredAtLabel: string;
};

type PortalPaymentHistoryTableProps = {
  rows: PortalPaymentHistoryRow[];
  /** Approve/reject and view-quote row menu. Off for read-only history views. */
  showActions?: boolean;
};

type SortField = "when" | "amount";
type SortDirection = "asc" | "desc";
type PendingReview = {
  row: PortalPaymentHistoryRow;
  decision: "approve" | "reject";
};

function statusBadgeClass(status: string) {
  const normalized = status.toLowerCase();
  if (normalized === "succeeded") return "admin-status-badge is-success";
  if (normalized === "canceled" || normalized === "failed") {
    return "admin-status-badge is-danger";
  }
  if (normalized === "processing" || normalized === "pending") {
    return "admin-status-badge is-accent";
  }
  return "admin-status-badge";
}

function compareNumbers(left: number, right: number, direction: SortDirection) {
  return direction === "asc" ? left - right : right - left;
}

function compareDates(left: string, right: string, direction: SortDirection) {
  const leftTime = new Date(left).getTime();
  const rightTime = new Date(right).getTime();
  return direction === "asc" ? leftTime - rightTime : rightTime - leftTime;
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

export function PortalPaymentHistoryTable({
  rows: initialRows,
  showActions = true,
}: PortalPaymentHistoryTableProps) {
  const router = useRouter();
  const [rows, setRows] = useState(initialRows);
  const [search, setSearch] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [dateOpen, setDateOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string[]>([]);
  const [methodFilter, setMethodFilter] = useState<string[]>([]);
  const [sortField, setSortField] = useState<SortField>("when");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [pendingReview, setPendingReview] = useState<PendingReview | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);
  const columnCount = showActions ? 9 : 8;

  const statusOptions = useMemo(() => {
    const byStatus = new Map<string, string>();
    for (const row of rows) {
      if (!byStatus.has(row.status)) byStatus.set(row.status, row.statusLabel);
    }
    return [...byStatus.entries()]
      .map(([value, label]) => ({ value, label }))
      .sort((left, right) => left.label.localeCompare(right.label));
  }, [rows]);

  const methodOptions = useMemo(() => {
    const byMethod = new Map<string, string>();
    for (const row of rows) {
      if (row.method && !byMethod.has(row.method)) {
        byMethod.set(row.method, row.methodLabel);
      }
    }
    return [...byMethod.entries()]
      .map(([value, label]) => ({ value, label }))
      .sort((left, right) => left.label.localeCompare(right.label));
  }, [rows]);

  const displayedRows = useMemo(() => {
    let next = [...rows];
    const query = search.trim().toLowerCase();
    const fromMs = dateFrom ? startOfDay(dateFrom) : null;
    const toMs = dateTo ? endOfDay(dateTo) : null;

    if (query) {
      next = next.filter((row) => {
        const haystack = [
          row.quoteReference,
          row.portalUserName ?? "",
          row.portalUserEmail ?? "",
          row.customerLabel,
          row.methodLabel,
          row.statusLabel,
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(query);
      });
    }

    if (fromMs != null) {
      next = next.filter((row) => new Date(row.occurredAt).getTime() >= fromMs);
    }
    if (toMs != null) {
      next = next.filter((row) => new Date(row.occurredAt).getTime() <= toMs);
    }

    if (statusFilter.length > 0) {
      next = next.filter((row) => statusFilter.includes(row.status));
    }

    if (methodFilter.length > 0) {
      next = next.filter((row) => row.method != null && methodFilter.includes(row.method));
    }

    next.sort((left, right) => {
      if (sortField === "amount") {
        return compareNumbers(left.amountUsd, right.amountUsd, sortDirection);
      }
      return compareDates(left.occurredAt, right.occurredAt, sortDirection);
    });

    return next;
  }, [rows, search, dateFrom, dateTo, statusFilter, methodFilter, sortField, sortDirection]);

  const paginationResetKey = useMemo(
    () =>
      `${sortField}:${sortDirection}:${search}:${dateFrom}:${dateTo}:${statusFilter.join(",")}:${methodFilter.join(",")}`,
    [sortField, sortDirection, search, dateFrom, dateTo, statusFilter, methodFilter],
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
  } = useTablePagination(displayedRows, {
    resetKey: paginationResetKey,
  });

  useEffect(() => {
    setRows(initialRows);
  }, [initialRows]);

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

  function toggleMethod(value: string) {
    setMethodFilter((current) =>
      current.includes(value) ? current.filter((item) => item !== value) : [...current, value],
    );
  }

  async function confirmReview() {
    if (!pendingReview) return;

    const { row, decision } = pendingReview;
    setBusyId(row.id);
    setError(null);
    setSuccessMessage(null);

    const result =
      decision === "approve"
        ? await approveManualPaymentAction(row.id)
        : await rejectManualPaymentAction(row.id);

    if (!result.ok) {
      setError(result.error);
      setBusyId(null);
      return;
    }

    setRows((current) =>
      current.map((item) => {
        if (item.id !== row.id) return item;
        if (decision === "approve") {
          return {
            ...item,
            status: "SUCCEEDED",
            statusLabel: "Succeeded",
            reviewable: false,
          };
        }
        return {
          ...item,
          status: "CANCELED",
          statusLabel: "Canceled",
          reviewable: false,
        };
      }),
    );

    setSuccessMessage(
      decision === "approve"
        ? `Approved deposit for ${row.quoteReference}.`
        : `Rejected deposit for ${row.quoteReference}. The customer can pay again.`,
    );
    setPendingReview(null);
    setBusyId(null);
    setOpenMenuId(null);
    router.refresh();
  }

  const blankRowCount = getAdminTableBlankRowCount(pageSize, paginatedItems.length);
  const activeFilterCount = statusFilter.length + methodFilter.length;
  const dateLabel = formatDateRangeLabel(dateFrom, dateTo);
  const isBusy = busyId !== null;

  if (rows.length === 0) {
    return (
      <AdminCard className="admin-empty-state">
        <p className="admin-empty-state-title">No payment events yet</p>
        <p className="admin-empty-state-copy">
          Quote payments from portal users will appear here.
        </p>
      </AdminCard>
    );
  }

  return (
    <div className="grid min-w-0 gap-3">
      {showActions && successMessage ? (
        <p className="admin-alert admin-alert-success" role="status">
          {successMessage}
        </p>
      ) : null}

      {showActions && error ? (
        <p className="admin-alert admin-alert-danger" role="alert">
          {error}
        </p>
      ) : null}

      {showActions ? (
        <ConfirmDialog
          open={pendingReview !== null}
          title={
            pendingReview?.decision === "approve"
              ? "Approve this bank transfer?"
              : "Reject this bank transfer?"
          }
          description={
            pendingReview
              ? pendingReview.decision === "approve"
                ? `Mark the ${formatCurrency(pendingReview.row.amountUsd)} deposit for ${pendingReview.row.quoteReference} as paid. The portal user will be able to continue with a confirmed order.`
                : `Cancel the reported ${pendingReview.row.methodLabel.toLowerCase()} for ${pendingReview.row.quoteReference}. The portal user can choose another payment method.`
              : undefined
          }
          confirmLabel={pendingReview?.decision === "approve" ? "Approve" : "Reject"}
          cancelLabel="Cancel"
          variant={pendingReview?.decision === "approve" ? "primary" : "danger"}
          loading={isBusy}
          onConfirm={() => void confirmReview()}
          onCancel={() => {
            if (isBusy) return;
            setPendingReview(null);
          }}
        />
      ) : null}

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
                aria-label="Search payment history"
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
                    {statusOptions.length > 0 ? (
                      <div className="login-history-filter-group">
                        <p className="login-history-filter-label">Status</p>
                        <div className="login-history-filter-options">
                          {statusOptions.map((option) => (
                            <label key={option.value} className="login-history-filter-option">
                              <input
                                type="checkbox"
                                checked={statusFilter.includes(option.value)}
                                onChange={() => toggleStatus(option.value)}
                              />
                              <span>{option.label}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    ) : null}
                    {methodOptions.length > 0 ? (
                      <div className="login-history-filter-group">
                        <p className="login-history-filter-label">Method</p>
                        <div className="login-history-filter-options">
                          {methodOptions.map((option) => (
                            <label key={option.value} className="login-history-filter-option">
                              <input
                                type="checkbox"
                                checked={methodFilter.includes(option.value)}
                                onChange={() => toggleMethod(option.value)}
                              />
                              <span>{option.label}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    ) : null}
                    {activeFilterCount > 0 ? (
                      <button
                        type="button"
                        className="login-history-clear-btn"
                        onClick={() => {
                          setStatusFilter([]);
                          setMethodFilter([]);
                        }}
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
                      label="When"
                      direction={sortField === "when" ? sortDirection : null}
                      onToggle={() => toggleSort("when")}
                    />
                  </th>
                  <th>Reference</th>
                  <th>Portal User</th>
                  <th>Customer</th>
                  <th className="col-numeric">
                    <ColumnHeaderSort
                      label="Amount"
                      direction={sortField === "amount" ? sortDirection : null}
                      onToggle={() => toggleSort("amount")}
                    />
                  </th>
                  <th>Method</th>
                  <th>Status</th>
                  {showActions ? (
                    <th className="login-history-actions-col">
                      <span className="sr-only">Actions</span>
                    </th>
                  ) : null}
                </tr>
              </thead>
              <tbody>
                {paginatedItems.length === 0 ? (
                  <tr>
                    <td colSpan={columnCount} className="px-5 py-8 text-center text-sm text-muted">
                      No payments match the current filters.
                    </td>
                  </tr>
                ) : (
                  paginatedItems.map((row, index) => {
                    const isRowBusy = showActions && busyId === row.id;
                    const quoteHref = `${PORTAL_MGMT_PREFIX}/quotes/${row.quoteId}`;

                    return (
                      <tr key={row.id} className={isRowBusy ? "opacity-50" : undefined}>
                        <td className="col-no">{rangeStart + index}</td>
                        <td>{row.occurredAtLabel}</td>
                        <td>
                          <Link href={quoteHref} className="admin-table-link">
                            {row.quoteReference}
                          </Link>
                        </td>
                        <td>
                          {row.portalUserName || row.portalUserEmail ? (
                            <span>
                              {row.portalUserName ?? "—"}
                              {row.portalUserEmail ? (
                                <span className="text-muted"> · {row.portalUserEmail}</span>
                              ) : null}
                            </span>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td>{row.customerLabel || "—"}</td>
                        <td className="col-numeric">{formatCurrency(row.amountUsd)}</td>
                        <td>{row.methodLabel}</td>
                        <td>
                          <span className={statusBadgeClass(row.status)}>
                            {row.statusLabel.toUpperCase()}
                          </span>
                        </td>
                        {showActions ? (
                          <td className="login-history-actions-col">
                            <AdminRowMenu
                              open={openMenuId === row.id}
                              onOpenChange={(open) => setOpenMenuId(open ? row.id : null)}
                              label={`Actions for ${row.quoteReference}`}
                              disabled={isBusy}
                              estimatedHeight={row.reviewable ? 140 : 52}
                            >
                              <Link href={quoteHref} role="menuitem" onClick={() => setOpenMenuId(null)}>
                                View quote
                              </Link>
                              {row.reviewable ? (
                                <>
                                  <button
                                    type="button"
                                    role="menuitem"
                                    className="is-approve"
                                    disabled={isBusy}
                                    onClick={() => {
                                      setOpenMenuId(null);
                                      setPendingReview({ row, decision: "approve" });
                                    }}
                                  >
                                    Approve
                                  </button>
                                  <button
                                    type="button"
                                    role="menuitem"
                                    className="is-reject"
                                    disabled={isBusy}
                                    onClick={() => {
                                      setOpenMenuId(null);
                                      setPendingReview({ row, decision: "reject" });
                                    }}
                                  >
                                    Reject
                                  </button>
                                </>
                              ) : null}
                            </AdminRowMenu>
                          </td>
                        ) : null}
                      </tr>
                    );
                  })
                )}
                <AdminTableBlankRows count={blankRowCount} columnCount={columnCount} />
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
