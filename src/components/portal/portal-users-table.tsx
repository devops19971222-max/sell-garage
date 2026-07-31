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
import { useTablePagination } from "@/hooks/use-table-pagination";
import {
  deletePortalUserAction,
  setPortalUserBlockedAction,
} from "@/server/portal/portal-user.actions";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

export type PortalUserRow = {
  id: string;
  name: string;
  email: string;
  quoteCount: number;
  acceptedQuoteCount: number;
  createdAt: string;
  createdAtLabel: string;
  blocked: boolean;
  verified: boolean;
};

type PortalUsersTableProps = {
  users: PortalUserRow[];
};

type PendingAction =
  | { type: "remove"; user: PortalUserRow }
  | { type: "block"; user: PortalUserRow; blocked: boolean };

type SortField = "quotes" | "activity" | "registered";
type SortDirection = "asc" | "desc";

const VERIFIED_FILTER_OPTIONS = [
  { value: "verified", label: "Verified" },
  { value: "unverified", label: "Unverified" },
] as const;

const ACCESS_FILTER_OPTIONS = [
  { value: "active", label: "Active" },
  { value: "blocked", label: "Blocked" },
] as const;

function verifiedBadgeClass(verified: boolean) {
  return verified ? "admin-status-badge is-success" : "admin-status-badge";
}

function activityRate(accepted: number, total: number) {
  if (total === 0) return -1;
  return accepted / total;
}

function activityPercent(accepted: number, total: number) {
  if (total === 0) return null;
  return Math.round((accepted / total) * 100);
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

export function PortalUsersTable({ users: initialUsers }: PortalUsersTableProps) {
  const router = useRouter();
  const [users, setUsers] = useState(initialUsers);
  const [search, setSearch] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [dateOpen, setDateOpen] = useState(false);
  const [verifiedFilter, setVerifiedFilter] = useState<string[]>([]);
  const [accessFilter, setAccessFilter] = useState<string[]>([]);
  const [sortField, setSortField] = useState<SortField>("registered");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const [actionUserId, setActionUserId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);

  const displayedUsers = useMemo(() => {
    let next = [...users];
    const query = search.trim().toLowerCase();
    const fromMs = dateFrom ? startOfDay(dateFrom) : null;
    const toMs = dateTo ? endOfDay(dateTo) : null;

    if (query) {
      next = next.filter((user) => {
        const haystack = `${user.name} ${user.email}`.toLowerCase();
        return haystack.includes(query);
      });
    }

    if (fromMs != null) {
      next = next.filter((user) => new Date(user.createdAt).getTime() >= fromMs);
    }
    if (toMs != null) {
      next = next.filter((user) => new Date(user.createdAt).getTime() <= toMs);
    }

    if (verifiedFilter.length > 0) {
      next = next.filter((user) => {
        const value = user.verified ? "verified" : "unverified";
        return verifiedFilter.includes(value);
      });
    }

    if (accessFilter.length > 0) {
      next = next.filter((user) => {
        const value = user.blocked ? "blocked" : "active";
        return accessFilter.includes(value);
      });
    }

    next.sort((left, right) => {
      if (sortField === "quotes") {
        return compareNumbers(left.quoteCount, right.quoteCount, sortDirection);
      }
      if (sortField === "activity") {
        return compareNumbers(
          activityRate(left.acceptedQuoteCount, left.quoteCount),
          activityRate(right.acceptedQuoteCount, right.quoteCount),
          sortDirection,
        );
      }
      return compareDates(left.createdAt, right.createdAt, sortDirection);
    });

    return next;
  }, [users, search, dateFrom, dateTo, verifiedFilter, accessFilter, sortField, sortDirection]);

  const paginationResetKey = useMemo(
    () =>
      `${sortField}:${sortDirection}:${search}:${dateFrom}:${dateTo}:${verifiedFilter.join(",")}:${accessFilter.join(",")}`,
    [sortField, sortDirection, search, dateFrom, dateTo, verifiedFilter, accessFilter],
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
  } = useTablePagination(displayedUsers, {
    resetKey: paginationResetKey,
  });

  useEffect(() => {
    setUsers(initialUsers);
  }, [initialUsers]);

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

  function toggleVerified(value: string) {
    setVerifiedFilter((current) =>
      current.includes(value) ? current.filter((item) => item !== value) : [...current, value],
    );
  }

  function toggleAccess(value: string) {
    setAccessFilter((current) =>
      current.includes(value) ? current.filter((item) => item !== value) : [...current, value],
    );
  }

  async function confirmAction() {
    if (!pendingAction) return;

    setActionUserId(pendingAction.user.id);
    setError(null);

    if (pendingAction.type === "remove") {
      const result = await deletePortalUserAction(pendingAction.user.id);
      if (!result.ok) {
        setError(result.error);
        setActionUserId(null);
        setPendingAction(null);
        return;
      }

      setUsers((current) => current.filter((user) => user.id !== pendingAction.user.id));
      setSuccessMessage(`${pendingAction.user.name} was removed successfully.`);
    } else {
      const result = await setPortalUserBlockedAction(pendingAction.user.id, pendingAction.blocked);
      if (!result.ok) {
        setError(result.error);
        setActionUserId(null);
        setPendingAction(null);
        return;
      }

      setUsers((current) =>
        current.map((user) =>
          user.id === pendingAction.user.id ? { ...user, blocked: pendingAction.blocked } : user,
        ),
      );
      setSuccessMessage(
        pendingAction.blocked
          ? `${pendingAction.user.name} has been blocked.`
          : `${pendingAction.user.name} has been unblocked.`,
      );
    }

    setPendingAction(null);
    setActionUserId(null);
    setOpenMenuId(null);
    router.refresh();
  }

  const blankRowCount = getAdminTableBlankRowCount(pageSize, paginatedItems.length);
  const activeFilterCount = verifiedFilter.length + accessFilter.length;
  const dateLabel = formatDateRangeLabel(dateFrom, dateTo);
  const isBusy = actionUserId !== null;

  if (users.length === 0) {
    return (
      <AdminCard className="admin-empty-state">
        <p className="admin-empty-state-title">No portal users yet</p>
        <p className="admin-empty-state-copy">
          Users appear here after they register through the customer portal.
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
        open={pendingAction !== null}
        title={
          pendingAction?.type === "remove"
            ? "Remove this user?"
            : pendingAction?.blocked
              ? "Block this user?"
              : "Unblock this user?"
        }
        description={
          pendingAction?.type === "remove"
            ? `${pendingAction.user.name} (${pendingAction.user.email}) will be permanently deleted. Their quotes will remain but will no longer be linked to this account.`
            : pendingAction?.blocked
              ? `${pendingAction.user.name} will no longer be able to sign in to the portal.`
              : `${pendingAction?.user.name} will be able to sign in to the portal again.`
        }
        confirmLabel={
          pendingAction?.type === "remove"
            ? "Remove"
            : pendingAction?.blocked
              ? "Block"
              : "Unblock"
        }
        cancelLabel="Cancel"
        variant={pendingAction?.type === "remove" ? "danger" : "primary"}
        loading={isBusy}
        onConfirm={() => void confirmAction()}
        onCancel={() => {
          if (isBusy) return;
          setPendingAction(null);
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
                aria-label="Search portal users"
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
                      <p className="login-history-filter-label">Verified Status</p>
                      <div className="login-history-filter-options">
                        {VERIFIED_FILTER_OPTIONS.map((option) => (
                          <label key={option.value} className="login-history-filter-option">
                            <input
                              type="checkbox"
                              checked={verifiedFilter.includes(option.value)}
                              onChange={() => toggleVerified(option.value)}
                            />
                            <span>{option.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                    <div className="login-history-filter-group">
                      <p className="login-history-filter-label">Access</p>
                      <div className="login-history-filter-options">
                        {ACCESS_FILTER_OPTIONS.map((option) => (
                          <label key={option.value} className="login-history-filter-option">
                            <input
                              type="checkbox"
                              checked={accessFilter.includes(option.value)}
                              onChange={() => toggleAccess(option.value)}
                            />
                            <span>{option.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                    {activeFilterCount > 0 ? (
                      <button
                        type="button"
                        className="login-history-clear-btn"
                        onClick={() => {
                          setVerifiedFilter([]);
                          setAccessFilter([]);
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
            <table className="admin-data-table w-full min-w-[58rem]">
              <thead>
                <tr>
                  <th className="col-no">#</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th className="col-numeric">
                    <ColumnHeaderSort
                      label="Total/Accept Quote"
                      direction={sortField === "quotes" ? sortDirection : null}
                      onToggle={() => toggleSort("quotes")}
                    />
                  </th>
                  <th className="col-numeric">
                    <ColumnHeaderSort
                      label="Activity"
                      direction={sortField === "activity" ? sortDirection : null}
                      onToggle={() => toggleSort("activity")}
                    />
                  </th>
                  <th>
                    <ColumnHeaderSort
                      label="Registered"
                      direction={sortField === "registered" ? sortDirection : null}
                      onToggle={() => toggleSort("registered")}
                    />
                  </th>
                  <th>Verified Status</th>
                  <th className="login-history-actions-col">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {paginatedItems.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-5 py-8 text-center text-sm text-muted">
                      No users match the current filters.
                    </td>
                  </tr>
                ) : (
                  paginatedItems.map((user, index) => {
                    const isRowBusy = actionUserId === user.id;
                    const percent = activityPercent(user.acceptedQuoteCount, user.quoteCount);

                    return (
                      <tr
                        key={user.id}
                        className={user.blocked ? "opacity-60" : isRowBusy ? "opacity-50" : undefined}
                      >
                        <td className="col-no">{rangeStart + index}</td>
                        <td>
                          {user.name}
                          {user.blocked ? (
                            <span className="ml-2 admin-status-badge is-danger">BLOCKED</span>
                          ) : null}
                        </td>
                        <td>{user.email}</td>
                        <td className="col-numeric">
                          {user.quoteCount}/{user.acceptedQuoteCount}
                        </td>
                        <td className="col-numeric">
                          {percent == null ? (
                            "—"
                          ) : (
                            <span style={percent < 40 ? { color: "var(--danger)" } : undefined}>
                              {percent}%
                            </span>
                          )}
                        </td>
                        <td>{user.createdAtLabel}</td>
                        <td>
                          <span className={verifiedBadgeClass(user.verified)}>
                            {user.verified ? "VERIFIED" : "UNVERIFIED"}
                          </span>
                        </td>
                        <td className="login-history-actions-col">
                          <AdminRowMenu
                            open={openMenuId === user.id}
                            onOpenChange={(open) => setOpenMenuId(open ? user.id : null)}
                            label={`Actions for ${user.name}`}
                            disabled={isBusy}
                            estimatedHeight={96}
                          >
                            <button
                              type="button"
                              role="menuitem"
                              disabled={isBusy}
                              onClick={() => {
                                setOpenMenuId(null);
                                setPendingAction({
                                  type: "block",
                                  user,
                                  blocked: !user.blocked,
                                });
                              }}
                            >
                              {user.blocked ? "Unblock" : "Block"}
                            </button>
                            <button
                              type="button"
                              role="menuitem"
                              className="is-reject"
                              disabled={isBusy}
                              onClick={() => {
                                setOpenMenuId(null);
                                setPendingAction({ type: "remove", user });
                              }}
                            >
                              Remove
                            </button>
                          </AdminRowMenu>
                        </td>
                      </tr>
                    );
                  })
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
    </div>
  );
}
