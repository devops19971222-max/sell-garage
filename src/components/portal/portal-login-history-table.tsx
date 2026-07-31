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
import { useTablePagination } from "@/hooks/use-table-pagination";
import {
  portalLoginDeviceLabel,
  type PortalLoginDeviceKind,
} from "@/lib/portal-login-device";
import { useEffect, useMemo, useRef, useState } from "react";

export type PortalLoginHistoryRow = {
  id: string;
  email: string;
  userName: string | null;
  success: boolean;
  reason: string | null;
  reasonLabel: string;
  device: PortalLoginDeviceKind;
  createdAt: string;
  createdAtLabel: string;
};

type PortalLoginHistoryTableProps = {
  rows: PortalLoginHistoryRow[];
};

type SortDirection = "asc" | "desc";

const RESULT_FILTER_OPTIONS = [
  { value: "success", label: "Success" },
  { value: "failed", label: "Failed" },
] as const;

function resultBadgeClass(success: boolean) {
  return success ? "admin-status-badge is-success" : "admin-status-badge is-danger";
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

function DeviceIcon({ kind }: { kind: PortalLoginDeviceKind }) {
  if (kind === "mobile") {
    return (
      <svg className="login-history-device-icon" viewBox="0 0 20 20" fill="none" aria-hidden>
        <rect x="6" y="2.5" width="8" height="15" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
        <path d="M9 14.5h2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (kind === "tablet") {
    return (
      <svg className="login-history-device-icon" viewBox="0 0 20 20" fill="none" aria-hidden>
        <rect x="4" y="2.5" width="12" height="15" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
        <path d="M9 14.5h2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg className="login-history-device-icon" viewBox="0 0 20 20" fill="none" aria-hidden>
      <rect x="2.5" y="3.5" width="15" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M7 16.5h6M10 13.5v3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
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

export function PortalLoginHistoryTable({ rows: initialRows }: PortalLoginHistoryTableProps) {
  const [rows, setRows] = useState(initialRows);
  const [search, setSearch] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [dateOpen, setDateOpen] = useState(false);
  const [resultFilter, setResultFilter] = useState<string[]>([]);
  const [reasonFilter, setReasonFilter] = useState<string[]>([]);
  const [sortDirection, setSortDirection] = useState<SortDirection | null>("desc");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);

  const reasonOptions = useMemo(
    () =>
      [
        ...new Set(
          rows
            .map((row) => row.reasonLabel)
            .filter((label) => label && label !== "—"),
        ),
      ].sort((left, right) => left.localeCompare(right)),
    [rows],
  );

  const displayedRows = useMemo(() => {
    let next = [...rows];
    const query = search.trim().toLowerCase();
    const fromMs = dateFrom ? startOfDay(dateFrom) : null;
    const toMs = dateTo ? endOfDay(dateTo) : null;

    if (query) {
      next = next.filter((row) => {
        const haystack = `${row.userName ?? ""} ${row.email} ${row.reasonLabel}`.toLowerCase();
        return haystack.includes(query);
      });
    }

    if (fromMs != null) {
      next = next.filter((row) => new Date(row.createdAt).getTime() >= fromMs);
    }
    if (toMs != null) {
      next = next.filter((row) => new Date(row.createdAt).getTime() <= toMs);
    }

    if (resultFilter.length > 0) {
      next = next.filter((row) => {
        const value = row.success ? "success" : "failed";
        return resultFilter.includes(value);
      });
    }

    if (reasonFilter.length > 0) {
      next = next.filter((row) => reasonFilter.includes(row.reasonLabel));
    }

    if (sortDirection) {
      next.sort((left, right) => compareDates(left.createdAt, right.createdAt, sortDirection));
    }

    return next;
  }, [rows, search, dateFrom, dateTo, resultFilter, reasonFilter, sortDirection]);

  const paginationResetKey = useMemo(
    () =>
      `${sortDirection ?? ""}:${search}:${dateFrom}:${dateTo}:${resultFilter.join(",")}:${reasonFilter.join(",")}`,
    [sortDirection, search, dateFrom, dateTo, resultFilter, reasonFilter],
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

  const blankRowCount = getAdminTableBlankRowCount(pageSize, paginatedItems.length);
  const activeFilterCount = resultFilter.length + reasonFilter.length;
  const dateLabel = formatDateRangeLabel(dateFrom, dateTo);

  async function copyEmail(email: string) {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      // Clipboard may be unavailable; ignore quietly.
    }
    setOpenMenuId(null);
  }

  function toggleResult(value: string) {
    setResultFilter((current) =>
      current.includes(value) ? current.filter((item) => item !== value) : [...current, value],
    );
  }

  function toggleReason(value: string) {
    setReasonFilter((current) =>
      current.includes(value) ? current.filter((item) => item !== value) : [...current, value],
    );
  }

  if (rows.length === 0) {
    return (
      <AdminCard className="admin-empty-state">
        <p className="admin-empty-state-title">No login events yet</p>
        <p className="admin-empty-state-copy">
          Portal sign-in attempts will appear here after users try to log in.
        </p>
      </AdminCard>
    );
  }

  return (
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
              aria-label="Search login attempts"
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
                    <p className="login-history-filter-label">Result</p>
                    <div className="login-history-filter-options">
                      {RESULT_FILTER_OPTIONS.map((option) => (
                        <label key={option.value} className="login-history-filter-option">
                          <input
                            type="checkbox"
                            checked={resultFilter.includes(option.value)}
                            onChange={() => toggleResult(option.value)}
                          />
                          <span>{option.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  {reasonOptions.length > 0 ? (
                    <div className="login-history-filter-group">
                      <p className="login-history-filter-label">Reason</p>
                      <div className="login-history-filter-options">
                        {reasonOptions.map((option) => (
                          <label key={option} className="login-history-filter-option">
                            <input
                              type="checkbox"
                              checked={reasonFilter.includes(option)}
                              onChange={() => toggleReason(option)}
                            />
                            <span>{option}</span>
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
                        setResultFilter([]);
                        setReasonFilter([]);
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
                <div className="login-history-popover-panel login-history-date-panel" role="dialog" aria-label="Date range">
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
          <table className="admin-data-table w-full min-w-[52rem]">
            <thead>
              <tr>
                <th className="col-no">#</th>
                <th>
                  <ColumnHeaderSort
                    label="When"
                    direction={sortDirection}
                    onToggle={() =>
                      setSortDirection((current) => (current === "desc" ? "asc" : "desc"))
                    }
                  />
                </th>
                <th>Portal User</th>
                <th>Email</th>
                <th>Result</th>
                <th>Reason</th>
                <th className="login-history-device-col">Device</th>
                <th className="login-history-actions-col">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {paginatedItems.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-8 text-center text-sm text-muted">
                    No login events match the current filters.
                  </td>
                </tr>
              ) : (
                paginatedItems.map((row, index) => (
                  <tr key={row.id}>
                    <td className="col-no">{rangeStart + index}</td>
                    <td>{row.createdAtLabel}</td>
                    <td>{row.userName ?? "—"}</td>
                    <td>{row.email}</td>
                    <td>
                      <span className={resultBadgeClass(row.success)}>
                        {row.success ? "SUCCESS" : "FAILED"}
                      </span>
                    </td>
                    <td className="text-muted">{row.reasonLabel}</td>
                    <td className="login-history-device-col">
                      <span
                        className="login-history-device"
                        title={portalLoginDeviceLabel(row.device)}
                      >
                        <DeviceIcon kind={row.device} />
                        <span className="sr-only">{portalLoginDeviceLabel(row.device)}</span>
                      </span>
                    </td>
                    <td className="login-history-actions-col">
                      <AdminRowMenu
                        open={openMenuId === row.id}
                        onOpenChange={(open) => setOpenMenuId(open ? row.id : null)}
                        label={`Actions for ${row.email}`}
                        estimatedHeight={52}
                      >
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => void copyEmail(row.email)}
                        >
                          Copy email
                        </button>
                      </AdminRowMenu>
                    </td>
                  </tr>
                ))
              )}
              <AdminTableBlankRows count={blankRowCount} columnCount={8} />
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
  );
}
