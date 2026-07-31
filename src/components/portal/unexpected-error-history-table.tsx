"use client";

import { AdminCard } from "@/components/admin/admin-card";
import {
  AdminTableBlankRows,
  getAdminTableBlankRowCount,
} from "@/components/admin/admin-table-blank-rows";
import { AdminTablePagination } from "@/components/admin/admin-table-pagination";
import { AdminTableScroll } from "@/components/admin/admin-table-scroll";
import { ColumnHeaderFilter } from "@/components/admin/column-header-filter";
import { ColumnHeaderSort } from "@/components/admin/column-header-sort";
import { Button } from "@/components/ui/button";
import { useTablePagination } from "@/hooks/use-table-pagination";
import { useEffect, useMemo, useState } from "react";

export type UnexpectedErrorHistoryRow = {
  id: string;
  source: string;
  message: string;
  stack: string | null;
  route: string | null;
  userName: string | null;
  userEmail: string | null;
  createdAt: string;
  createdAtLabel: string;
};

type UnexpectedErrorHistoryTableProps = {
  rows: UnexpectedErrorHistoryRow[];
};

type SortDirection = "asc" | "desc";

function compareDates(left: string, right: string, direction: SortDirection) {
  const leftTime = new Date(left).getTime();
  const rightTime = new Date(right).getTime();
  return direction === "asc" ? leftTime - rightTime : rightTime - leftTime;
}

function DetailField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1">
      <dt className="text-[0.65rem] font-semibold uppercase tracking-[0.08em] text-muted">
        {label}
      </dt>
      <dd className="text-sm text-paper-dk">{children}</dd>
    </div>
  );
}

function UnexpectedErrorDetailDialog({
  row,
  onClose,
}: {
  row: UnexpectedErrorHistoryRow | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!row) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [row, onClose]);

  if (!row) return null;

  const userLabel =
    row.userName || row.userEmail
      ? [row.userName, row.userEmail].filter(Boolean).join(" · ")
      : "—";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close dialog"
        className="absolute inset-0 bg-ink/70 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="unexpected-error-detail-title"
        className="admin-card relative flex max-h-[min(90vh,44rem)] w-full max-w-2xl flex-col shadow-2xl shadow-black/40"
      >
        <div className="border-b border-line/60 px-6 py-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[0.65rem] font-semibold uppercase tracking-[0.08em] text-muted">
                Unexpected error
              </p>
              <h2
                id="unexpected-error-detail-title"
                className="mt-1 text-base font-semibold text-paper"
              >
                {row.message}
              </h2>
            </div>
            <Button type="button" variant="ghost" size="sm" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
          <dl className="grid gap-4 sm:grid-cols-2">
            <DetailField label="When">{row.createdAtLabel}</DetailField>
            <DetailField label="Source">
              <code className="text-xs">{row.source}</code>
            </DetailField>
            <DetailField label="User">{userLabel}</DetailField>
            <DetailField label="Route">
              <span className="break-all text-xs text-muted">{row.route ?? "—"}</span>
            </DetailField>
          </dl>

          <div className="mt-5 grid gap-1">
            <p className="text-[0.65rem] font-semibold uppercase tracking-[0.08em] text-muted">
              Message
            </p>
            <p className="text-sm leading-relaxed text-paper-dk">{row.message}</p>
          </div>

          <div className="mt-5 grid gap-1">
            <p className="text-[0.65rem] font-semibold uppercase tracking-[0.08em] text-muted">
              Stack trace
            </p>
            {row.stack ? (
              <pre className="max-h-64 overflow-auto whitespace-pre-wrap break-words rounded-md bg-[var(--admin-surface-muted,rgba(0,0,0,0.2))] p-3 text-xs text-muted">
                {row.stack}
              </pre>
            ) : (
              <p className="text-sm text-muted">No stack trace recorded.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function UnexpectedErrorHistoryTable({ rows }: UnexpectedErrorHistoryTableProps) {
  const [sourceFilter, setSourceFilter] = useState<string[]>([]);
  const [sortDirection, setSortDirection] = useState<SortDirection | null>("desc");
  const [selectedRow, setSelectedRow] = useState<UnexpectedErrorHistoryRow | null>(null);

  const sourceOptions = useMemo(
    () => [...new Set(rows.map((row) => row.source))].sort((a, b) => a.localeCompare(b)),
    [rows],
  );

  const displayedRows = useMemo(() => {
    let next = [...rows];

    if (sourceFilter.length > 0) {
      next = next.filter((row) => sourceFilter.includes(row.source));
    }

    if (sortDirection) {
      next.sort((left, right) => compareDates(left.createdAt, right.createdAt, sortDirection));
    }

    return next;
  }, [rows, sourceFilter, sortDirection]);

  const paginationResetKey = useMemo(
    () => `${sortDirection ?? ""}:${sourceFilter.join(",")}`,
    [sortDirection, sourceFilter],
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

  const blankRowCount = getAdminTableBlankRowCount(paginatedItems.length, pageSize);

  if (rows.length === 0) {
    return (
      <AdminCard className="admin-empty-state">
        <p className="admin-empty-state-title">No unexpected errors yet</p>
        <p className="admin-empty-state-copy">
          Server and API failures that are not expected domain errors will appear here.
        </p>
      </AdminCard>
    );
  }

  return (
    <>
      <AdminCard padding="none" className="admin-list-card">
        <div className="admin-table-shell admin-table-shell--nested">
          <AdminTableScroll pageSize={pageSize}>
            <table className="admin-data-table admin-data-table--header-filters w-full min-w-[56rem]">
              <thead>
                <tr>
                  <th className="col-no">No.</th>
                  <th className="col-filterable">
                    <ColumnHeaderSort
                      label="When"
                      direction={sortDirection}
                      onToggle={() =>
                        setSortDirection((current) => (current === "desc" ? "asc" : "desc"))
                      }
                    />
                  </th>
                  <th className="col-filterable">
                    <ColumnHeaderFilter
                      label="Source"
                      values={sourceFilter}
                      options={sourceOptions}
                      onChange={setSourceFilter}
                    />
                  </th>
                  <th>Message</th>
                  <th>User</th>
                  <th>Route</th>
                </tr>
              </thead>
              <tbody>
                {paginatedItems.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-8 text-center text-sm text-muted">
                      No errors match the current filters.
                    </td>
                  </tr>
                ) : (
                  paginatedItems.map((row, index) => (
                    <tr
                      key={row.id}
                      role="button"
                      tabIndex={0}
                      className="cursor-pointer"
                      onClick={() => setSelectedRow(row)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          setSelectedRow(row);
                        }
                      }}
                    >
                      <td className="col-no">{rangeStart + index}</td>
                      <td>{row.createdAtLabel}</td>
                      <td>
                        <code className="text-xs">{row.source}</code>
                      </td>
                      <td>
                        <span className="admin-table-link">{row.message}</span>
                      </td>
                      <td>
                        {row.userName || row.userEmail
                          ? (row.userName ?? row.userEmail)
                          : "—"}
                      </td>
                      <td className="text-xs text-muted">{row.route ?? "—"}</td>
                    </tr>
                  ))
                )}
                <AdminTableBlankRows count={blankRowCount} columnCount={6} />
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

      <UnexpectedErrorDetailDialog row={selectedRow} onClose={() => setSelectedRow(null)} />
    </>
  );
}
