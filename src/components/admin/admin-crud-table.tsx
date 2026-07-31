"use client";

import { AdminOptionManagerDialog } from "@/components/admin/admin-option-manager-dialog";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { AdminTableLoading } from "@/components/admin/admin-table-loading";
import {
  AdminTableBlankRows,
  getAdminTableBlankRowCount,
} from "@/components/admin/admin-table-blank-rows";
import { AdminTablePagination } from "@/components/admin/admin-table-pagination";
import { AdminTableScroll } from "@/components/admin/admin-table-scroll";
import { AdminCard } from "@/components/admin/admin-card";
import { AdminFieldInput } from "@/components/admin/admin-field-input";
import { isMoneyField } from "@/components/admin/admin-field-types";
import {
  ADMIN_CRUD_CONFIRM_COPY,
  type AdminCrudPendingAction,
  type AdminCrudRow,
  type AdminCrudTableProps,
} from "@/components/admin/admin-crud-table-types";
import {
  draftToPayload,
  formatCellValue,
  rowToDraft,
} from "@/components/admin/admin-crud-table-utils";
import { Button } from "@/components/ui/button";
import { useAdminSelectOptions } from "@/hooks/use-admin-select-options";
import { useTablePagination } from "@/hooks/use-table-pagination";
import { useCallback, useEffect, useState } from "react";

export type { AdminField } from "@/components/admin/admin-field-types";
export { formatMoneyInput, isMoneyField } from "@/components/admin/admin-field-types";

export function AdminCrudTable({
  title,
  apiPath,
  fields,
  idKey = "id",
}: AdminCrudTableProps) {
  const [rows, setRows] = useState<AdminCrudRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [createDraft, setCreateDraft] = useState<Record<string, string>>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [pendingAction, setPendingAction] = useState<AdminCrudPendingAction | null>(null);
  const [confirmLoading, setConfirmLoading] = useState(false);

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
    rows,
    apiPath,
    idKey,
  });

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(apiPath);
      if (!response.ok) throw new Error("Failed to load data");
      setRows((await response.json()) as AdminCrudRow[]);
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
  } = useTablePagination(rows);

  function startEdit(row: AdminCrudRow) {
    setEditingId(String(row[idKey]));
    setEditDraft(rowToDraft(row, fields));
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
    const response = await fetch(apiPath, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draftToPayload(createDraft, fields)),
    });

    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      setError(body.error ?? "Failed to create row");
      return false;
    }

    setCreateDraft({});
    await load();
    return true;
  }

  async function saveEdit(id: string) {
    setSaving(true);
    setError(null);

    const response = await fetch(`${apiPath}/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draftToPayload(editDraft, fields)),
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

  const dialog = pendingAction ? ADMIN_CRUD_CONFIRM_COPY[pendingAction.type] : null;

  return (
    <div className="grid gap-6">
      <div>
        <h2 className="text-xl font-normal tracking-tight text-paper">{title}</h2>
        <p className="mt-1 text-sm text-muted">
          Manage master data imported from the Excel quoting engine.
        </p>
      </div>

      {error ? <p className="text-sm text-red-300">{error}</p> : null}

      <form onSubmit={requestCreateRow} className="admin-card-glass accent-top-line grid gap-3 rounded-2xl p-4 md:grid-cols-3">
        {fields.map((field) => (
          <label key={field.key} className="grid gap-1 text-sm text-paper-dk">
            {field.label}
            <AdminFieldInput
              field={field}
              options={mergeOptions(field)}
              value={createDraft[field.key] ?? ""}
              onChange={(value) =>
                setCreateDraft((current) => ({ ...current, [field.key]: value }))
              }
              onAddOption={(value) => addFieldOption(field.key, value)}
              onManageOptions={
                field.allowAddNew ? () => openOptionManager(field) : undefined
              }
              required={field.required !== false}
            />
          </label>
        ))}
        <div className="flex items-end">
          <Button type="submit" className="btn-glow rounded-xl px-5">
            Add row
          </Button>
        </div>
      </form>

      {loading ? (
        <AdminTableLoading title="Loading data" detail="Fetching master data records…" />
      ) : (
        <AdminCard padding="none" variant="glass" className="admin-table-shell">
          <AdminTableScroll pageSize={pageSize}>
            <table className="admin-data-table">
              <thead>
                <tr>
                  {fields.map((field) => (
                    <th key={field.key}>{field.label}</th>
                  ))}
                  <th className="col-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedItems.map((row) => {
                  const rowId = String(row[idKey]);
                  const isEditing = editingId === rowId;

                  return (
                    <tr key={rowId} className={isEditing ? "is-editing" : undefined}>
                      {fields.map((field) => (
                        <td key={field.key} className={isMoneyField(field) ? "col-numeric" : undefined}>
                          {isEditing ? (
                            <AdminFieldInput
                              field={field}
                              options={mergeOptions(field)}
                              compact
                              value={editDraft[field.key] ?? ""}
                              onChange={(value) =>
                                setEditDraft((current) => ({
                                  ...current,
                                  [field.key]: value,
                                }))
                              }
                              onAddOption={(value) => addFieldOption(field.key, value)}
                              onManageOptions={
                                field.allowAddNew ? () => openOptionManager(field) : undefined
                              }
                              required={field.required !== false}
                            />
                          ) : (
                            <span className={isMoneyField(field) ? "admin-cell-money" : "text-paper"}>
                              {formatCellValue(field, row[field.key])}
                            </span>
                          )}
                        </td>
                      ))}
                      <td className="col-actions">
                        <div className="admin-action-group">
                          {isEditing ? (
                            <>
                              <button
                                type="button"
                                disabled={saving || confirmLoading}
                                onClick={() => setPendingAction({ type: "save", id: rowId })}
                                className="admin-action-link is-edit disabled:opacity-50"
                              >
                                {saving ? "Saving…" : "Save"}
                              </button>
                              <button
                                type="button"
                                disabled={saving || confirmLoading}
                                onClick={cancelEdit}
                                className="admin-action-link text-muted disabled:opacity-50"
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              disabled={editingId !== null || confirmLoading}
                              onClick={() => startEdit(row)}
                              className="admin-action-link is-edit disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              Edit
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={(editingId !== null && !isEditing) || confirmLoading}
                            onClick={() => setPendingAction({ type: "delete", id: rowId })}
                            className="admin-action-link is-delete disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                <AdminTableBlankRows
                  count={getAdminTableBlankRowCount(pageSize, paginatedItems.length)}
                  columnCount={fields.length + 1}
                />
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
        </AdminCard>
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
