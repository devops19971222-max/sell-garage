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
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import type { QuoteListItem } from "@/domain/quote-list";
import { LOGIC_TEST_PREFIX } from "@/lib/backoffice-sections";
import { portalQuoteStatusLabel } from "@/lib/portal-quote-display";
import { formatCurrency } from "@/lib/utils";
import {
  compareNullableNumber,
  normalizeQuoteStatus,
  statusClass,
  uniqueSortedQuoteStatuses,
  type SortDirection,
  type SortField,
} from "@/components/quotes/quotes-table-helpers";
import { QuotesTableRowActions } from "@/components/quotes/quotes-table-row-actions";
import { deleteQuoteAction, rejectQuoteAction } from "@/server/quotes/quote.actions";
import { useTablePagination } from "@/hooks/use-table-pagination";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

export type { QuoteListItem } from "@/domain/quote-list";

type QuotesTableProps = {
  initialQuotes: QuoteListItem[];
  detailPathPrefix?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  showPortalUser?: boolean;
  allowRemove?: boolean;
  allowReject?: boolean;
};

export function QuotesTable({
  initialQuotes,
  detailPathPrefix = `${LOGIC_TEST_PREFIX}/quotes`,
  emptyTitle = "No quotes yet",
  emptyDescription = "Create one after seeding master data.",
  showPortalUser = false,
  allowRemove = true,
  allowReject = false,
}: QuotesTableProps) {
  const router = useRouter();
  const [quotes, setQuotes] = useState(initialQuotes);
  const [pendingRemove, setPendingRemove] = useState<QuoteListItem | null>(null);
  const [pendingReject, setPendingReject] = useState<QuoteListItem | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string[]>([]);
  const [sortField, setSortField] = useState<SortField>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const showActions = allowRemove || allowReject;

  const statusOptions = useMemo(
    () => uniqueSortedQuoteStatuses(quotes.map((quote) => quote.status)),
    [quotes],
  );

  const displayedQuotes = useMemo(() => {
    let next = [...quotes];

    if (statusFilter.length > 0) {
      next = next.filter((quote) => statusFilter.includes(normalizeQuoteStatus(quote.status)));
    }

    if (sortField) {
      next.sort((left, right) => {
        if (sortField === "spaces") {
          return compareNullableNumber(left.parkingSpaces, right.parkingSpaces, sortDirection);
        }
        return compareNullableNumber(left.sellingPriceUsd, right.sellingPriceUsd, sortDirection);
      });
    }

    return next;
  }, [quotes, sortDirection, sortField, statusFilter]);

  const paginationResetKey = useMemo(
    () => `${sortField ?? ""}:${sortDirection}:${statusFilter.join(",")}`,
    [sortDirection, sortField, statusFilter],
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

  async function confirmRemove() {
    if (!pendingRemove) return;

    setBusyId(pendingRemove.id);
    setError(null);

    const result = await deleteQuoteAction(pendingRemove.id);
    if (!result.ok) {
      setError(result.error);
      setBusyId(null);
      setPendingRemove(null);
      return;
    }

    const removedReference = pendingRemove.reference;
    setQuotes((current) => current.filter((item) => item.id !== pendingRemove.id));
    setSuccessMessage(`Quote ${removedReference} was removed successfully.`);
    setPendingRemove(null);
    setBusyId(null);
    router.refresh();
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
    router.refresh();
  }

  if (quotes.length === 0) {
    return (
      <AdminCard className="admin-empty-state">
        <p className="admin-empty-state-title">{emptyTitle}</p>
        <p className="admin-empty-state-copy">{emptyDescription}</p>
      </AdminCard>
    );
  }

  const columnCount = 7 + (showPortalUser ? 1 : 0) + (showActions ? 1 : 0);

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

      {allowRemove ? (
        <ConfirmDialog
          open={pendingRemove !== null}
          title="Remove this quote?"
          description={
            pendingRemove
              ? `Quote ${pendingRemove.reference} will be permanently deleted. This cannot be undone.`
              : undefined
          }
          confirmLabel="Remove"
          cancelLabel="Cancel"
          variant="danger"
          loading={busyId !== null}
          onConfirm={confirmRemove}
          onCancel={() => {
            if (busyId) return;
            setPendingRemove(null);
          }}
        />
      ) : null}

      {allowReject ? (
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
          loading={busyId !== null}
          onConfirm={confirmReject}
          onCancel={() => {
            if (busyId) return;
            setPendingReject(null);
          }}
        />
      ) : null}

      <AdminCard padding="none" className="admin-list-card">
        <div className="admin-table-shell admin-table-shell--nested">
          <AdminTableScroll pageSize={pageSize}>
            <table className="admin-data-table admin-data-table--header-filters w-full min-w-[56rem]">
              <thead>
                <tr>
                  <th className="col-no">No.</th>
                  <th>Reference</th>
                  {showPortalUser ? <th>Portal user</th> : null}
                  <th>Customer</th>
                  <th>Product</th>
                  <th className="col-filterable col-numeric">
                    <ColumnHeaderSort
                      label="Spaces"
                      direction={sortField === "spaces" ? sortDirection : null}
                      onToggle={() => toggleSort("spaces")}
                    />
                  </th>
                  <th className="col-filterable col-numeric">
                    <ColumnHeaderSort
                      label="Selling price"
                      direction={sortField === "price" ? sortDirection : null}
                      onToggle={() => toggleSort("price")}
                    />
                  </th>
                  <th className="col-filterable">
                    <ColumnHeaderFilter
                      label="Status"
                      values={statusFilter}
                      options={statusOptions}
                      onChange={setStatusFilter}
                      formatOption={portalQuoteStatusLabel}
                    />
                  </th>
                  {showActions ? <th className="col-actions">Actions</th> : null}
                </tr>
              </thead>
              <tbody>
                {paginatedItems.length === 0 ? (
                  <tr>
                    <td colSpan={columnCount} className="px-5 py-8 text-center text-sm text-muted">
                      No quotes match the current filters.
                    </td>
                  </tr>
                ) : (
                  <>
                    {paginatedItems.map((quote, index) => {
                      const isRejected = normalizeQuoteStatus(quote.status) === "REJECTED";
                      const isBusy = busyId === quote.id;

                      return (
                        <tr
                          key={quote.id}
                          className={isBusy ? "opacity-50" : undefined}
                        >
                          <td className="col-no">{(page - 1) * pageSize + index + 1}</td>
                          <td>
                            <Link
                              href={`${detailPathPrefix}/${quote.id}`}
                              className="admin-table-link"
                            >
                              {quote.reference}
                            </Link>
                          </td>
                          {showPortalUser ? (
                            <td className="min-w-[10rem]">
                              {quote.portalUser ? (
                                <span className="break-words font-medium text-paper">
                                  {quote.portalUser.name}
                                  {quote.portalUser.blocked ? (
                                    <span className="ml-2 admin-status-badge">Blocked</span>
                                  ) : null}
                                </span>
                              ) : (
                                <span className="text-muted">—</span>
                              )}
                            </td>
                          ) : null}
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
                              {portalQuoteStatusLabel(quote.status)}
                            </span>
                          </td>
                          {showActions ? (
                            <td className="col-actions">
                              <QuotesTableRowActions
                                quote={quote}
                                isRejected={isRejected}
                                isBusy={isBusy}
                                busyId={busyId}
                                pendingRejectId={pendingReject?.id ?? null}
                                pendingRemoveId={pendingRemove?.id ?? null}
                                allowReject={allowReject}
                                allowRemove={allowRemove}
                                onReject={setPendingReject}
                                onRemove={setPendingRemove}
                              />
                            </td>
                          ) : null}
                        </tr>
                      );
                    })}
                    <AdminTableBlankRows
                      count={getAdminTableBlankRowCount(pageSize, paginatedItems.length)}
                      columnCount={columnCount}
                    />
                  </>
                )}
              </tbody>
            </table>
          </AdminTableScroll>

          <AdminTablePagination
            page={page}
            pageSize={pageSize}
            totalItems={totalItems}
            totalPages={totalPages}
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
