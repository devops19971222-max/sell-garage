"use client";

import { AdminFieldInput } from "@/components/admin/admin-field-input";
import type { AdminField } from "@/components/admin/admin-field-types";
import type { AdminFilteredTableRow } from "@/components/admin/admin-filtered-table-editor-types";
import { isNumericField } from "@/components/admin/admin-filtered-table-editor-utils";
import {
  AdminTableBlankRows,
  getAdminTableBlankRowCount,
} from "@/components/admin/admin-table-blank-rows";
import { AdminTablePagination } from "@/components/admin/admin-table-pagination";
import { AdminTableScroll } from "@/components/admin/admin-table-scroll";
import { ColumnHeaderFilter } from "@/components/admin/column-header-filter";
import type { ReactNode } from "react";

type AdminFilteredTableViewProps = {
  tableFields: AdminField[];
  filterKeySet: Set<string>;
  filters: Record<string, string[]>;
  filterOptions: Record<string, string[]>;
  setFilter: (key: string, values: string[]) => void;
  rows: AdminFilteredTableRow[];
  paginatedItems: AdminFilteredTableRow[];
  activeFilterCount: number;
  emptyMessage: string;
  filteredEmptyMessage: string;
  editingId: string | null;
  editDraft: Record<string, string>;
  setEditDraft: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  mergeOptions: (field: AdminField) => string[];
  addFieldOption: (fieldKey: string, value: string) => void;
  openOptionManager: (field: AdminField) => void;
  formatCellValue: (field: AdminField, value: string | number | null) => ReactNode;
  page: number;
  pageSize: number;
  setPage: (page: number) => void;
  setPageSize: (size: number) => void;
  totalItems: number;
  totalPages: number;
  rangeStart: number;
  rangeEnd: number;
  saving: boolean;
  confirmLoading: boolean;
  startEdit: (row: AdminFilteredTableRow) => void;
  cancelEdit: () => void;
  onRequestSave: (id: string) => void;
  onRequestDelete: (id: string) => void;
};

export function AdminFilteredTableView({
  tableFields,
  filterKeySet,
  filters,
  filterOptions,
  setFilter,
  rows,
  paginatedItems,
  activeFilterCount,
  emptyMessage,
  filteredEmptyMessage,
  editingId,
  editDraft,
  setEditDraft,
  mergeOptions,
  addFieldOption,
  openOptionManager,
  formatCellValue,
  page,
  pageSize,
  setPage,
  setPageSize,
  totalItems,
  totalPages,
  rangeStart,
  rangeEnd,
  saving,
  confirmLoading,
  startEdit,
  cancelEdit,
  onRequestSave,
  onRequestDelete,
}: AdminFilteredTableViewProps) {
  return (
    <div className="admin-table-shell admin-table-shell--nested">
      <AdminTableScroll pageSize={pageSize}>
        <table className="admin-data-table admin-data-table--header-filters">
          <thead>
            <tr>
              <th className="col-no">No.</th>
              {tableFields.map((field) => {
                const isFilterable = filterKeySet.has(field.key);

                return (
                  <th
                    key={field.key}
                    className={
                      isFilterable
                        ? "col-filterable"
                        : isNumericField(field)
                          ? "col-numeric"
                          : undefined
                    }
                  >
                    {isFilterable ? (
                      <ColumnHeaderFilter
                        label={field.label}
                        values={filters[field.key] ?? []}
                        options={filterOptions[field.key] ?? []}
                        formatOption={
                          field.optionLabels
                            ? (value) => field.optionLabels?.[value] ?? value
                            : undefined
                        }
                        onChange={(values) => setFilter(field.key, values)}
                      />
                    ) : (
                      field.label
                    )}
                  </th>
                );
              })}
              <th className="col-actions">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={tableFields.length + 2} className="px-5 py-8 text-center text-muted">
                  {activeFilterCount > 0 ? filteredEmptyMessage : emptyMessage}
                </td>
              </tr>
            ) : (
              <>
                {paginatedItems.map((row, index) => {
                  const rowId = String(row.id);
                  const isEditing = editingId === rowId;

                  return (
                    <tr key={rowId} className={isEditing ? "is-editing" : undefined}>
                      <td className="col-no">{(page - 1) * pageSize + index + 1}</td>
                      {tableFields.map((field) => (
                        <td
                          key={field.key}
                          className={isNumericField(field) ? "col-numeric" : undefined}
                        >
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
                            formatCellValue(field, row[field.key])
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
                                onClick={() => onRequestSave(rowId)}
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
                            onClick={() => onRequestDelete(rowId)}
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
                  columnCount={tableFields.length + 2}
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
  );
}
