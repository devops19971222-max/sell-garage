"use client";

import { buildPaginationPages, clampPage } from "@/lib/pagination-pages";
import { TABLE_PAGE_SIZE_OPTIONS } from "@/hooks/use-table-pagination";
import { useEffect, useState } from "react";

type AdminTablePaginationProps = {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  rangeStart: number;
  rangeEnd: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  pageSizeOptions?: readonly number[];
};

function IconChevronLeft({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" aria-hidden>
      <path
        d="M12.5 5 7.5 10l5 5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconChevronRight({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" aria-hidden>
      <path
        d="m7.5 5 5 5-5 5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconChevronDoubleLeft({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" aria-hidden>
      <path
        d="M11.5 5 6.5 10l5 5M15.5 5 10.5 10l5 5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconChevronDoubleRight({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" aria-hidden>
      <path
        d="m4.5 5 5 5-5 5M8.5 5l5 5-5 5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function AdminTablePagination({
  page,
  pageSize,
  totalItems,
  totalPages,
  rangeStart,
  rangeEnd,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = TABLE_PAGE_SIZE_OPTIONS,
}: AdminTablePaginationProps) {
  const [gotoValue, setGotoValue] = useState(String(page));

  useEffect(() => {
    setGotoValue(String(page));
  }, [page]);

  if (totalItems === 0) {
    return null;
  }

  const pageItems = buildPaginationPages(page, totalPages);
  const showPageNumbers = totalPages > 1;

  function submitGotoPage() {
    const parsed = Number(gotoValue);
    if (!Number.isFinite(parsed)) {
      setGotoValue(String(page));
      return;
    }

    const nextPage = clampPage(parsed, totalPages);
    setGotoValue(String(nextPage));
    if (nextPage !== page) onPageChange(nextPage);
  }

  return (
    <div
      className="admin-table-toolbar admin-table-toolbar--pagination"
      role="navigation"
      aria-label="Table pagination"
    >
      <div className="admin-table-pagination-summary">
        <p className="admin-table-toolbar-meta admin-table-pagination-range">
          Showing{" "}
          <span className="admin-table-pagination-value">{rangeStart}</span>
          <span className="admin-table-pagination-separator">–</span>
          <span className="admin-table-pagination-value">{rangeEnd}</span>
          <span className="admin-table-pagination-of">of</span>
          <span className="admin-table-pagination-value">{totalItems}</span>
          <span className="admin-table-pagination-of">results</span>
        </p>
      </div>

      <div className="admin-table-pagination-controls">
        <label className="admin-table-pagination-size">
          <span className="admin-table-pagination-label">Rows per page</span>
          <select
            value={pageSize}
            onChange={(event) => onPageSizeChange(Number(event.target.value))}
            className="admin-input admin-input-compact admin-table-pagination-select"
            aria-label="Rows per page"
          >
            {pageSizeOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>

        {showPageNumbers ? (
          <div className="admin-table-pagination-nav" aria-label="Page navigation">
            <button
              type="button"
              className="admin-table-pagination-icon-btn"
              onClick={() => onPageChange(1)}
              disabled={page <= 1}
              aria-label="First page"
            >
              <IconChevronDoubleLeft className="admin-table-pagination-icon" />
            </button>
            <button
              type="button"
              className="admin-table-pagination-icon-btn"
              onClick={() => onPageChange(page - 1)}
              disabled={page <= 1}
              aria-label="Previous page"
            >
              <IconChevronLeft className="admin-table-pagination-icon" />
            </button>

            <div className="admin-table-pagination-pages" role="list">
              {pageItems.map((item, index) =>
                item === "ellipsis" ? (
                  <span
                    key={`ellipsis-${index}`}
                    className="admin-table-pagination-ellipsis"
                    aria-hidden
                  >
                    …
                  </span>
                ) : (
                  <button
                    key={item}
                    type="button"
                    role="listitem"
                    className={`admin-table-pagination-page-btn${item === page ? " is-active" : ""}`}
                    onClick={() => onPageChange(item)}
                    aria-label={`Page ${item}`}
                    aria-current={item === page ? "page" : undefined}
                  >
                    {item}
                  </button>
                ),
              )}
            </div>

            <span className="admin-table-pagination-divider" aria-hidden />

            <button
              type="button"
              className="admin-table-pagination-icon-btn"
              onClick={() => onPageChange(page + 1)}
              disabled={page >= totalPages}
              aria-label="Next page"
            >
              <IconChevronRight className="admin-table-pagination-icon" />
            </button>
            <button
              type="button"
              className="admin-table-pagination-icon-btn"
              onClick={() => onPageChange(totalPages)}
              disabled={page >= totalPages}
              aria-label="Last page"
            >
              <IconChevronDoubleRight className="admin-table-pagination-icon" />
            </button>
          </div>
        ) : (
          <div className="admin-table-pagination-nav admin-table-pagination-nav--single" aria-hidden>
            <span className="admin-table-pagination-page-btn is-active">1</span>
          </div>
        )}

        {showPageNumbers ? (
          <form
            className="admin-table-pagination-goto"
            onSubmit={(event) => {
              event.preventDefault();
              submitGotoPage();
            }}
          >
            <span className="admin-table-pagination-label">Go to</span>
            <input
              type="number"
              min={1}
              max={totalPages}
              value={gotoValue}
              onChange={(event) => setGotoValue(event.target.value)}
              onBlur={submitGotoPage}
              className="admin-input admin-input-compact admin-table-pagination-goto-input"
              aria-label={`Go to page, between 1 and ${totalPages}`}
            />
            <button type="submit" className="admin-table-pagination-goto-btn">
              Go
            </button>
          </form>
        ) : null}
      </div>
    </div>
  );
}
