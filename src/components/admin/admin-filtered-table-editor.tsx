"use client";

import { AdminOptionManagerDialog } from "@/components/admin/admin-option-manager-dialog";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import type { AdminField } from "@/components/admin/admin-field-types";
import {
  ADMIN_FILTERED_TABLE_CONFIRM_COPY,
  type AdminFilteredTableEditorConfig,
  type AdminFilteredTablePendingAction,
  type AdminFilteredTableRow,
} from "@/components/admin/admin-filtered-table-editor-types";
import {
  draftToPayload,
  rowToDraft,
} from "@/components/admin/admin-filtered-table-editor-utils";
import { formatDefaultAdminCellValue } from "@/components/admin/admin-filtered-table-format";
import {
  AdminFilteredTableCreateForm,
  AdminFilteredTableToolbar,
} from "@/components/admin/admin-filtered-table-toolbar";
import { AdminFilteredTableView } from "@/components/admin/admin-filtered-table-view";
import { useAdminFilteredTableFilters } from "@/components/admin/use-admin-filtered-table-filters";
import { AdminTableLoading } from "@/components/admin/admin-table-loading";
import { useAdminSelectOptions } from "@/hooks/use-admin-select-options";
import { useTablePagination } from "@/hooks/use-table-pagination";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";

export type { AdminFilteredTableEditorConfig } from "@/components/admin/admin-filtered-table-editor-types";

export function AdminFilteredTableEditor({ config }: { config: AdminFilteredTableEditorConfig }) {
  const {
    apiPath,
    fields,
    filterFieldKeys,
    accentPillKeys = ["productCode", "structureType"],
    formFields = fields,
    tableFields = fields,
    formGridClass = "admin-form-panel-grid--wide",
    formatCellValue: formatCellValueOverride,
    prepareCreatePayload,
    prepareUpdatePayload,
    prepareFormDraft,
    getFilterValue,
  } = config;
  const filterKeySet = useMemo(() => new Set(filterFieldKeys), [filterFieldKeys]);
  const accentKeySet = useMemo(() => new Set(accentPillKeys), [accentPillKeys]);

  const [allRows, setAllRows] = useState<AdminFilteredTableRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [createDraft, setCreateDraft] = useState<Record<string, string>>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [pendingAction, setPendingAction] = useState<AdminFilteredTablePendingAction | null>(null);
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [addFormOpen, setAddFormOpen] = useState(false);

  const getFieldValue = useCallback(
    (fieldKey: string, row: AdminFilteredTableRow) =>
      getFilterValue ? getFilterValue(fieldKey, row) : String(row[fieldKey] ?? "").trim(),
    [getFilterValue],
  );

  const { filters, rows, activeFilterCount, setFilter, clearAllFilters } =
    useAdminFilteredTableFilters(filterFieldKeys, allRows, getFilterValue);

  const {
    mergeOptions,
    listOptions,
    countUsage,
    addFieldOption,
    removeFieldOption,
    restoreFieldOption,
    renameFieldOption,
    managerField,
    openOptionManager,
    closeOptionManager,
    managerLoading,
    managerError,
    hiddenOptions,
  } = useAdminSelectOptions({
    rows: allRows,
    apiPath,
    prepareUpdatePayload,
    getFieldValue,
  });

  function formatCellValue(field: AdminField, value: string | number | null): ReactNode {
    if (formatCellValueOverride) {
      return formatCellValueOverride(field, value);
    }
    return formatDefaultAdminCellValue(field, value, accentKeySet);
  }

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    setEditingId(null);
    setEditDraft({});

    try {
      const response = await fetch(apiPath);
      if (!response.ok) throw new Error("Failed to load rows");
      setAllRows((await response.json()) as AdminFilteredTableRow[]);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, [apiPath]);

  useEffect(() => {
    load();
  }, [load]);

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
  } = useTablePagination(rows, { resetKey: filters });

  const filterFieldByKey = useMemo(() => {
    const byKey = new Map<string, AdminField>();
    for (const field of [...fields, ...formFields, ...tableFields]) {
      if (filterKeySet.has(field.key)) {
        byKey.set(field.key, field);
      }
    }
    return byKey;
  }, [fields, formFields, tableFields, filterKeySet]);

  const filterOptions = useMemo(
    () =>
      Object.fromEntries(
        filterFieldKeys.map((key) => {
          const field = filterFieldByKey.get(key) ?? { key, label: key, type: "text" };
          return [key, mergeOptions(field as AdminField)];
        }),
      ) as Record<string, string[]>,
    [filterFieldKeys, filterFieldByKey, mergeOptions],
  );

  function startEdit(row: AdminFilteredTableRow) {
    setEditingId(String(row.id));
    let draft = rowToDraft(row, formFields);
    if (prepareFormDraft) {
      draft = prepareFormDraft(row, draft);
    }
    setEditDraft(draft);
    setError(null);
  }

  function cancelEdit() {
    setEditingId(null);
    setEditDraft({});
    setError(null);
  }

  function requestCreateRow(event: React.FormEvent) {
    event.preventDefault();
    setPendingAction({ type: "add" });
  }

  async function createRow() {
    let payload = draftToPayload(createDraft, formFields);
    if (prepareCreatePayload) {
      payload = prepareCreatePayload(payload, createDraft, allRows);
    }

    const response = await fetch(apiPath, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      setError(body.error ?? "Failed to create row");
      return false;
    }

    setCreateDraft({});
    setAddFormOpen(false);
    await load();
    return true;
  }

  async function saveEdit(id: string) {
    setSaving(true);
    setError(null);

    let payload = draftToPayload(editDraft, formFields);
    if (prepareUpdatePayload) {
      payload = prepareUpdatePayload(payload, editDraft);
    }

    const response = await fetch(`${apiPath}/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    setSaving(false);

    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      setError(body.error ?? "Failed to save changes");
      return false;
    }

    setEditingId(null);
    setEditDraft({});
    await load();
    return true;
  }

  async function deleteRow(id: string) {
    if (editingId === id) cancelEdit();

    const response = await fetch(`${apiPath}/${id}`, { method: "DELETE" });
    if (!response.ok) {
      setError("Failed to delete row");
      return false;
    }

    await load();
    return true;
  }

  async function handleConfirm() {
    if (!pendingAction) return;

    setConfirmLoading(true);
    let ok = false;

    if (pendingAction.type === "add") {
      ok = await createRow();
    } else if (pendingAction.type === "save") {
      ok = await saveEdit(pendingAction.id);
    } else if (pendingAction.type === "delete") {
      ok = await deleteRow(pendingAction.id);
    }

    setConfirmLoading(false);
    if (ok) setPendingAction(null);
  }

  const createFormComplete = formFields.every((field) => {
    const raw = createDraft[field.key] ?? "";
    return field.required === false || raw.trim() !== "";
  });

  const dialog = pendingAction ? ADMIN_FILTERED_TABLE_CONFIRM_COPY[pendingAction.type] : null;

  return (
    <div className="grid gap-4">
      {error ? (
        <div className="admin-alert admin-alert-danger" role="alert">
          {error}
        </div>
      ) : null}

      <AdminFilteredTableToolbar
        icon={config.toolbar.icon}
        heading={config.toolbar.heading}
        addButtonLabel={config.toolbar.addButtonLabel}
        loading={loading}
        shownCount={rows.length}
        totalCount={allRows.length}
        activeFilterCount={activeFilterCount}
        clearAllFilters={clearAllFilters}
        addFormOpen={addFormOpen}
        setAddFormOpen={setAddFormOpen}
      />

      {addFormOpen ? (
        <AdminFilteredTableCreateForm
          formFields={formFields}
          formGridClass={formGridClass}
          createDraft={createDraft}
          setCreateDraft={setCreateDraft}
          mergeOptions={mergeOptions}
          addFieldOption={addFieldOption}
          openOptionManager={openOptionManager}
          createFormComplete={createFormComplete}
          confirmLoading={confirmLoading}
          onSubmit={requestCreateRow}
        />
      ) : null}

      {loading ? (
        <AdminTableLoading title={config.toolbar.loadingTitle} detail={config.toolbar.loadingDetail} />
      ) : (
        <AdminFilteredTableView
          tableFields={tableFields}
          filterKeySet={filterKeySet}
          filters={filters}
          filterOptions={filterOptions}
          setFilter={setFilter}
          rows={rows}
          paginatedItems={paginatedItems}
          activeFilterCount={activeFilterCount}
          emptyMessage={config.toolbar.emptyMessage}
          filteredEmptyMessage={config.toolbar.filteredEmptyMessage}
          editingId={editingId}
          editDraft={editDraft}
          setEditDraft={setEditDraft}
          mergeOptions={mergeOptions}
          addFieldOption={addFieldOption}
          openOptionManager={openOptionManager}
          formatCellValue={formatCellValue}
          page={page}
          pageSize={pageSize}
          setPage={setPage}
          setPageSize={setPageSize}
          totalItems={totalItems}
          totalPages={totalPages}
          rangeStart={rangeStart}
          rangeEnd={rangeEnd}
          saving={saving}
          confirmLoading={confirmLoading}
          startEdit={startEdit}
          cancelEdit={cancelEdit}
          onRequestSave={(id) => setPendingAction({ type: "save", id })}
          onRequestDelete={(id) => setPendingAction({ type: "delete", id })}
        />
      )}

      <AdminOptionManagerDialog
        open={managerField !== null}
        field={managerField}
        options={managerField ? listOptions(managerField) : []}
        hiddenOptions={managerField ? (hiddenOptions[managerField.key] ?? []) : []}
        countUsage={(value) => (managerField ? countUsage(managerField.key, value) : 0)}
        loading={managerLoading}
        error={managerError}
        onClose={closeOptionManager}
        onRemove={(value) =>
          managerField ? removeFieldOption(managerField.key, value) : { ok: false, error: "No field selected." }
        }
        onRestore={(value) => {
          if (managerField) restoreFieldOption(managerField.key, value);
        }}
        onRename={async (oldValue, newValue) => {
          if (!managerField) return { ok: false, error: "No field selected." };
          const result = await renameFieldOption(managerField.key, oldValue, newValue);
          if (result.ok && (result.updated ?? 0) > 0) {
            await load();
          }
          return result;
        }}
      />

      <ConfirmDialog
        open={pendingAction !== null}
        title={dialog?.title ?? ""}
        description={dialog?.description}
        confirmLabel={dialog?.confirmLabel}
        variant={dialog?.variant}
        loading={confirmLoading}
        onConfirm={handleConfirm}
        onCancel={() => setPendingAction(null)}
      />
    </div>
  );
}
