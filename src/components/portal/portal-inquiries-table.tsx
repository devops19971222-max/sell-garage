"use client";

import { AdminCard } from "@/components/admin/admin-card";
import {
  AdminTableBlankRows,
  getAdminTableBlankRowCount,
} from "@/components/admin/admin-table-blank-rows";
import { AdminTablePagination } from "@/components/admin/admin-table-pagination";
import { AdminTableScroll } from "@/components/admin/admin-table-scroll";
import { ColumnHeaderSort } from "@/components/admin/column-header-sort";
import { PortalInquiryDetailDialog } from "@/components/portal/portal-inquiry-detail-dialog";
import type {
  PortalInquiryMessageListRow,
  PortalInquiryRow,
} from "@/components/portal/portal-inquiry-types";
import {
  getPortalInquiryMessageItemStatus,
  portalInquiryRowFromMessageListRow,
  portalInquiryStatusBadgeClass,
  portalInquiryStatusLabel,
} from "@/components/portal/portal-inquiry-types";
import { PortalInquiriesRowActions } from "@/components/portal/portal-inquiries-row-actions";
import {
  filterAndSortInquiryMessages,
  formatDateRangeLabel,
  formatDateTime,
  STATUS_FILTER_OPTIONS,
  truncateMessagePreview,
  type SortDirection,
} from "@/components/portal/portal-inquiries-table-helpers";
import { useTablePagination } from "@/hooks/use-table-pagination";
import { markContactInquiryReadAction } from "@/server/portal/contact-inquiry.actions";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

export type { PortalInquiryRow } from "@/components/portal/portal-inquiry-types";

type PortalInquiriesTableProps = {
  messageItems: PortalInquiryMessageListRow[];
};

function patchInquiryFieldsOnMessageRows(
  rows: PortalInquiryMessageListRow[],
  inquiryId: string,
  patch: Partial<
    Pick<
      PortalInquiryMessageListRow,
      | "read"
      | "responded"
      | "responseSubject"
      | "responseMessage"
      | "respondedAt"
      | "respondedAtLabel"
      | "adminLastReadAt"
    >
  >,
) {
  return rows.map((item) => (item.inquiryId === inquiryId ? { ...item, ...patch } : item));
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

export function PortalInquiriesTable({ messageItems: initialMessageItems }: PortalInquiriesTableProps) {
  const router = useRouter();
  const [messageItems, setMessageItems] = useState(initialMessageItems);
  const [search, setSearch] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [dateOpen, setDateOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string[]>([]);
  const [subjectFilter, setSubjectFilter] = useState<string[]>([]);
  const [sortDirection, setSortDirection] = useState<SortDirection | null>("desc");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [selectedInquiry, setSelectedInquiry] = useState<PortalInquiryRow | null>(null);
  const [actionId, setActionId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);

  function closeDialog() {
    setSelectedInquiry(null);
  }

  const subjectOptions = useMemo(
    () => [...new Set(messageItems.map((row) => row.subject))].sort((a, b) => a.localeCompare(b)),
    [messageItems],
  );

  const displayedRows = useMemo(
    () =>
      filterAndSortInquiryMessages(messageItems, {
        search,
        statusFilter,
        subjectFilter,
        dateFrom,
        dateTo,
        sortDirection,
      }),
    [messageItems, search, statusFilter, subjectFilter, dateFrom, dateTo, sortDirection],
  );

  const paginationResetKey = useMemo(
    () =>
      `${sortDirection ?? ""}:${search}:${dateFrom}:${dateTo}:${statusFilter.join(",")}:${subjectFilter.join(",")}`,
    [sortDirection, search, dateFrom, dateTo, statusFilter, subjectFilter],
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
    setMessageItems(initialMessageItems);
    setSelectedInquiry((current) => {
      if (!current) return current;
      const latestRow = initialMessageItems.find((item) => item.inquiryId === current.id);
      if (!latestRow) return null;
      return portalInquiryRowFromMessageListRow(latestRow);
    });
  }, [initialMessageItems]);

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

  function toggleStatus(value: string) {
    setStatusFilter((current) =>
      current.includes(value) ? current.filter((item) => item !== value) : [...current, value],
    );
  }

  function toggleSubject(value: string) {
    setSubjectFilter((current) =>
      current.includes(value) ? current.filter((item) => item !== value) : [...current, value],
    );
  }

  async function openInquiry(row: PortalInquiryMessageListRow) {
    setError(null);

    const inquiryRow = portalInquiryRowFromMessageListRow(row);
    setSelectedInquiry(inquiryRow.read ? inquiryRow : { ...inquiryRow, read: true });
    if (row.read) return;

    setActionId(row.id);
    const result = await markContactInquiryReadAction(row.inquiryId);
    setActionId(null);

    if (!result.ok) {
      setError(result.error);
      setSelectedInquiry(inquiryRow);
      return;
    }

    const nowIso = new Date().toISOString();
    setMessageItems((current) =>
      patchInquiryFieldsOnMessageRows(current, row.inquiryId, {
        read: true,
        adminLastReadAt: nowIso,
      }),
    );
    router.refresh();
  }

  function handleAdminChatMessageSent(message: { body: string; createdAt: string }) {
    if (!selectedInquiry) return;

    const respondedAtLabel = formatDateTime(message.createdAt);
    setSelectedInquiry((current) =>
      current
        ? {
            ...current,
            read: true,
            responded: true,
            responseMessage: message.body,
            respondedAt: message.createdAt,
            respondedAtLabel,
          }
        : current,
    );
    setMessageItems((current) =>
      patchInquiryFieldsOnMessageRows(current, selectedInquiry.id, {
        read: true,
        responded: true,
        responseMessage: message.body,
        respondedAt: message.createdAt,
        respondedAtLabel,
        adminLastReadAt: message.createdAt,
      }),
    );
    router.refresh();
  }

  const blankRowCount = getAdminTableBlankRowCount(pageSize, paginatedItems.length);
  const isBusy = actionId !== null;
  const activeFilterCount = statusFilter.length + subjectFilter.length;
  const dateLabel = formatDateRangeLabel(dateFrom, dateTo);

  if (messageItems.length === 0) {
    return (
      <AdminCard className="admin-empty-state">
        <p className="admin-empty-state-title">No messages yet</p>
        <p className="admin-empty-state-copy">
          Contact form submissions and live chat messages from the customer portal will appear here.
        </p>
      </AdminCard>
    );
  }

  return (
    <>
      {error ? (
        <p className="admin-alert admin-alert-danger" role="alert">
          {error}
        </p>
      ) : null}

      <PortalInquiryDetailDialog
        inquiry={selectedInquiry}
        busy={isBusy}
        onClose={closeDialog}
        onAdminChatMessageSent={handleAdminChatMessageSent}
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
                aria-label="Search inquiries"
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
                        {STATUS_FILTER_OPTIONS.map((value) => (
                          <label key={value} className="login-history-filter-option">
                            <input
                              type="checkbox"
                              checked={statusFilter.includes(value)}
                              onChange={() => toggleStatus(value)}
                            />
                            <span>{portalInquiryStatusLabel(value)}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                    {subjectOptions.length > 0 ? (
                      <div className="login-history-filter-group">
                        <p className="login-history-filter-label">Subject</p>
                        <div className="login-history-filter-options">
                          {subjectOptions.map((value) => (
                            <label key={value} className="login-history-filter-option">
                              <input
                                type="checkbox"
                                checked={subjectFilter.includes(value)}
                                onChange={() => toggleSubject(value)}
                              />
                              <span>{value}</span>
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
                          setSubjectFilter([]);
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
            <table className="admin-data-table w-full min-w-[72rem]">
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
                  <th>Name</th>
                  <th>Email</th>
                  <th>Subject</th>
                  <th>Message</th>
                  <th>Status</th>
                  <th className="col-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedItems.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-5 py-8 text-center text-sm text-muted">
                      No messages match the current filters.
                    </td>
                  </tr>
                ) : (
                  paginatedItems.map((row, index) => {
                    const isRowBusy = actionId === row.id;
                    const status = getPortalInquiryMessageItemStatus(row);
                    const displayName =
                      row.senderRole === "USER" ? row.senderName?.trim() || row.name : "NextSpan Support";

                    return (
                      <tr key={row.id} className={isRowBusy ? "opacity-50" : undefined}>
                        <td className="col-no">{rangeStart + index}</td>
                        <td>{row.createdAtLabel}</td>
                        <td className="font-medium text-paper">
                          {displayName}
                          {row.company ? (
                            <span className="mt-0.5 block text-xs font-normal text-muted">
                              {row.company}
                            </span>
                          ) : null}
                        </td>
                        <td className="text-paper-dk">
                          <a href={`mailto:${row.email}`} className="admin-action-link is-edit">
                            {row.email}
                          </a>
                          {row.phone ? (
                            <span className="mt-0.5 block text-xs text-muted">{row.phone}</span>
                          ) : null}
                        </td>
                        <td>{row.subject}</td>
                        <td className="max-w-[16rem] text-paper-dk">
                          <span className="line-clamp-2 whitespace-pre-wrap text-sm">
                            {truncateMessagePreview(row.body)}
                          </span>
                        </td>
                        <td>
                          <span className={portalInquiryStatusBadgeClass(status)}>
                            {portalInquiryStatusLabel(status)}
                          </span>
                        </td>
                        <td className="col-actions">
                          <PortalInquiriesRowActions
                            row={row}
                            disabled={isBusy}
                            onView={(inquiry) => void openInquiry(inquiry)}
                          />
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
    </>
  );
}
