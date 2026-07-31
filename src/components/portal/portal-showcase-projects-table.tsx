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
import { IconPlus } from "@/components/admin/admin-icons";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import {
  PortalShowcaseProjectDialog,
  type ShowcaseProjectFormValues,
} from "@/components/portal/portal-showcase-project-dialog";
import type { PortalShowcaseProjectRow } from "@/components/portal/portal-showcase-project-types";
import { Button } from "@/components/ui/button";
import { useTablePagination } from "@/hooks/use-table-pagination";
import {
  createShowcaseProjectAction,
  deleteShowcaseProjectAction,
  updateShowcaseProjectAction,
} from "@/server/portal/showcase-project.actions";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

type PortalShowcaseProjectsTableProps = {
  projects: PortalShowcaseProjectRow[];
};

type SortField = "sortOrder" | "updatedAt";
type SortDirection = "asc" | "desc";

const STATUS_FILTER_OPTIONS = [
  { value: "published", label: "Published" },
  { value: "draft", label: "Draft" },
  { value: "featured", label: "Featured" },
] as const;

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

export function PortalShowcaseProjectsTable({
  projects: initialProjects,
}: PortalShowcaseProjectsTableProps) {
  const router = useRouter();
  const [projects, setProjects] = useState(initialProjects);
  const [search, setSearch] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [dateOpen, setDateOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string[]>([]);
  const [productFilter, setProductFilter] = useState<string[]>([]);
  const [sortField, setSortField] = useState<SortField>("sortOrder");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<PortalShowcaseProjectRow | null>(null);
  const [pendingDelete, setPendingDelete] = useState<PortalShowcaseProjectRow | null>(null);
  const [actionId, setActionId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setProjects(initialProjects);
  }, [initialProjects]);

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

  const productOptions = useMemo(
    () => [...new Set(projects.map((row) => row.productLine))].sort((a, b) => a.localeCompare(b)),
    [projects],
  );

  const displayedRows = useMemo(() => {
    let next = [...projects];
    const query = search.trim().toLowerCase();
    const fromMs = dateFrom ? startOfDay(dateFrom) : null;
    const toMs = dateTo ? endOfDay(dateTo) : null;

    if (query) {
      next = next.filter((row) => {
        const haystack = [
          row.title,
          row.structureType,
          row.productLine,
          row.location,
          row.description,
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(query);
      });
    }

    if (fromMs != null) {
      next = next.filter((row) => new Date(row.updatedAt).getTime() >= fromMs);
    }
    if (toMs != null) {
      next = next.filter((row) => new Date(row.updatedAt).getTime() <= toMs);
    }

    if (statusFilter.length > 0) {
      next = next.filter((row) => {
        const tags = new Set<string>([row.published ? "published" : "draft"]);
        if (row.featured) tags.add("featured");
        return statusFilter.some((value) => tags.has(value));
      });
    }

    if (productFilter.length > 0) {
      next = next.filter((row) => productFilter.includes(row.productLine));
    }

    next.sort((left, right) => {
      if (sortField === "updatedAt") {
        return compareDates(left.updatedAt, right.updatedAt, sortDirection);
      }
      return compareNumbers(left.sortOrder, right.sortOrder, sortDirection);
    });

    return next;
  }, [projects, search, dateFrom, dateTo, statusFilter, productFilter, sortField, sortDirection]);

  const paginationResetKey = useMemo(
    () =>
      `${sortField}:${sortDirection}:${search}:${dateFrom}:${dateTo}:${statusFilter.join(",")}:${productFilter.join(",")}`,
    [sortField, sortDirection, search, dateFrom, dateTo, statusFilter, productFilter],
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

  const blankRowCount = getAdminTableBlankRowCount(pageSize, paginatedItems.length);
  const activeFilterCount = statusFilter.length + productFilter.length;
  const dateLabel = formatDateRangeLabel(dateFrom, dateTo);
  const isBusy = actionId !== null || saving;

  function toggleSort(field: SortField) {
    if (sortField === field) {
      setSortDirection((current) => (current === "asc" ? "desc" : "asc"));
      return;
    }
    setSortField(field);
    setSortDirection(field === "updatedAt" ? "desc" : "asc");
  }

  function toggleStatus(value: string) {
    setStatusFilter((current) =>
      current.includes(value) ? current.filter((item) => item !== value) : [...current, value],
    );
  }

  function toggleProduct(value: string) {
    setProductFilter((current) =>
      current.includes(value) ? current.filter((item) => item !== value) : [...current, value],
    );
  }

  function openCreate() {
    setEditingProject(null);
    setDialogOpen(true);
    setError(null);
    setOpenMenuId(null);
  }

  function openEdit(project: PortalShowcaseProjectRow) {
    setEditingProject(project);
    setDialogOpen(true);
    setError(null);
    setOpenMenuId(null);
  }

  async function handleSave(values: ShowcaseProjectFormValues) {
    setSaving(true);
    setError(null);
    setSuccessMessage(null);
    try {
      if (editingProject) {
        const result = await updateShowcaseProjectAction(editingProject.id, values);
        if (!result.ok) throw new Error(result.error);
        setSuccessMessage("Project updated.");
      } else {
        const result = await createShowcaseProjectAction(values);
        if (!result.ok) throw new Error(result.error);
        setSuccessMessage("Project created.");
      }
      setDialogOpen(false);
      setEditingProject(null);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    setActionId(pendingDelete.id);
    setError(null);
    setSuccessMessage(null);
    try {
      const result = await deleteShowcaseProjectAction(pendingDelete.id);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setProjects((current) => current.filter((row) => row.id !== pendingDelete.id));
      setSuccessMessage("Project deleted.");
      setPendingDelete(null);
      router.refresh();
    } finally {
      setActionId(null);
    }
  }

  if (projects.length === 0) {
    return (
      <div className="grid min-w-0 gap-3">
        {error ? (
          <p className="admin-alert admin-alert-danger" role="alert">
            {error}
          </p>
        ) : null}
        <div className="flex justify-end">
          <Button type="button" size="sm" onClick={openCreate}>
            <IconPlus className="h-3.5 w-3.5" />
            Add project
          </Button>
        </div>
        <AdminCard className="admin-empty-state">
          <p className="admin-empty-state-title">No showcase projects yet</p>
          <p className="admin-empty-state-copy">
            Add a case-study project to show it on the customer portal.
          </p>
        </AdminCard>
        <PortalShowcaseProjectDialog
          open={dialogOpen}
          project={editingProject}
          busy={saving}
          onClose={() => {
            if (saving) return;
            setDialogOpen(false);
            setEditingProject(null);
          }}
          onSubmit={handleSave}
        />
      </div>
    );
  }

  return (
    <div className="grid min-w-0 gap-3">
      {error ? (
        <p className="admin-alert admin-alert-danger" role="alert">
          {error}
        </p>
      ) : null}
      {successMessage ? (
        <p className="admin-alert admin-alert-success" role="status">
          {successMessage}
        </p>
      ) : null}

      <AdminCard padding="none" className="admin-list-card login-history-card login-history-card--tall-rows">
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
                aria-label="Search showcase projects"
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
                    {productOptions.length > 0 ? (
                      <div className="login-history-filter-group">
                        <p className="login-history-filter-label">Product</p>
                        <div className="login-history-filter-options">
                          {productOptions.map((option) => (
                            <label key={option} className="login-history-filter-option">
                              <input
                                type="checkbox"
                                checked={productFilter.includes(option)}
                                onChange={() => toggleProduct(option)}
                              />
                              <span>{option}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    ) : null}
                    <div className="login-history-filter-group">
                      <p className="login-history-filter-label">Status</p>
                      <div className="login-history-filter-options">
                        {STATUS_FILTER_OPTIONS.map((option) => (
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
                    {activeFilterCount > 0 ? (
                      <button
                        type="button"
                        className="login-history-clear-btn"
                        onClick={() => {
                          setStatusFilter([]);
                          setProductFilter([]);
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

              <Button type="button" size="sm" onClick={openCreate}>
                <IconPlus className="h-3.5 w-3.5" />
                Add project
              </Button>
            </div>
          </div>

          <AdminTableScroll pageSize={pageSize}>
            <table className="admin-data-table w-full min-w-[56rem]">
              <thead>
                <tr>
                  <th className="col-no">#</th>
                  <th>Project</th>
                  <th>Product</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th className="col-numeric">
                    <ColumnHeaderSort
                      label="Order"
                      direction={sortField === "sortOrder" ? sortDirection : null}
                      onToggle={() => toggleSort("sortOrder")}
                    />
                  </th>
                  <th>
                    <ColumnHeaderSort
                      label="Updated"
                      direction={sortField === "updatedAt" ? sortDirection : null}
                      onToggle={() => toggleSort("updatedAt")}
                    />
                  </th>
                  <th className="login-history-actions-col">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {paginatedItems.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-5 py-8 text-center text-sm text-muted">
                      No showcase projects match the current filters.
                    </td>
                  </tr>
                ) : (
                  paginatedItems.map((project, index) => {
                    const isRowBusy = actionId === project.id;
                    return (
                      <tr key={project.id} className={isRowBusy ? "opacity-50" : undefined}>
                        <td className="col-no">{rangeStart + index}</td>
                        <td>
                          <div className="flex items-center gap-2.5">
                            <div className="h-8 w-12 shrink-0 overflow-hidden rounded border border-line/60 bg-ink/40">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={project.imageUrl}
                                alt=""
                                className="h-full w-full object-cover"
                              />
                            </div>
                            <div className="min-w-0 leading-tight">
                              <p className="truncate font-medium text-paper">{project.title}</p>
                              <p className="truncate text-xs text-muted">
                                {project.structureType}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="text-paper-dk">{project.productLine}</td>
                        <td className="text-paper-dk">{project.location}</td>
                        <td>
                          <div className="flex flex-nowrap items-center gap-1">
                            <span
                              className={
                                project.published
                                  ? "admin-status-badge is-success"
                                  : "admin-status-badge"
                              }
                            >
                              {project.published ? "PUBLISHED" : "DRAFT"}
                            </span>
                            {project.featured ? (
                              <span className="admin-status-badge is-accent">FEATURED</span>
                            ) : null}
                          </div>
                        </td>
                        <td className="col-numeric text-paper-dk">{project.sortOrder}</td>
                        <td>{project.updatedAtLabel}</td>
                        <td className="login-history-actions-col">
                          <AdminRowMenu
                            open={openMenuId === project.id}
                            onOpenChange={(open) => setOpenMenuId(open ? project.id : null)}
                            label={`Actions for ${project.title}`}
                            disabled={isBusy}
                            estimatedHeight={88}
                          >
                            <button
                              type="button"
                              role="menuitem"
                              disabled={isBusy}
                              onClick={() => openEdit(project)}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              role="menuitem"
                              className="is-reject"
                              disabled={isBusy}
                              onClick={() => {
                                setOpenMenuId(null);
                                setPendingDelete(project);
                              }}
                            >
                              Delete
                            </button>
                          </AdminRowMenu>
                        </td>
                      </tr>
                    );
                  })
                )}
                <AdminTableBlankRows columnCount={8} count={blankRowCount} />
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

      <PortalShowcaseProjectDialog
        open={dialogOpen}
        project={editingProject}
        busy={saving}
        onClose={() => {
          if (saving) return;
          setDialogOpen(false);
          setEditingProject(null);
        }}
        onSubmit={handleSave}
      />

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete showcase project?"
        description={
          pendingDelete
            ? `${pendingDelete.title} will be removed from the portal Projects page.`
            : undefined
        }
        confirmLabel="Delete"
        loading={actionId === pendingDelete?.id}
        onConfirm={() => void confirmDelete()}
        onCancel={() => {
          if (actionId) return;
          setPendingDelete(null);
        }}
      />
    </div>
  );
}
