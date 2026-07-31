"use client";

type SortDirection = "asc" | "desc" | null;

type ColumnHeaderSortProps = {
  label: string;
  direction: SortDirection;
  onToggle: () => void;
};

export function ColumnHeaderSort({ label, direction, onToggle }: ColumnHeaderSortProps) {
  const sortState =
    direction === "asc" ? ", ascending" : direction === "desc" ? ", descending" : "";

  return (
    <button
      type="button"
      className={`admin-th-sort-trigger${direction ? " is-active" : ""}`}
      onClick={onToggle}
      aria-label={`Sort by ${label}${sortState}`}
    >
      <span className="admin-th-sort-text">{label}</span>
      <span className="admin-th-sort-icons" aria-hidden>
        <svg
          className={`admin-th-sort-icon admin-th-sort-icon--up${direction === "asc" ? " is-active" : ""}`}
          viewBox="0 0 8 5"
          fill="currentColor"
        >
          <path d="M4 0 7.5 4.5h-7L4 0Z" />
        </svg>
        <svg
          className={`admin-th-sort-icon admin-th-sort-icon--down${direction === "desc" ? " is-active" : ""}`}
          viewBox="0 0 8 5"
          fill="currentColor"
        >
          <path d="M4 5 0.5 0.5h7L4 5Z" />
        </svg>
      </span>
    </button>
  );
}
