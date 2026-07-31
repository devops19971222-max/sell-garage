"use client";

import { AdminFieldInput } from "@/components/admin/admin-field-input";
import type { AdminField } from "@/components/admin/admin-field-types";
import { Button } from "@/components/ui/button";

type AdminFilteredTableToolbarProps = {
  icon: string;
  heading: string;
  addButtonLabel: string;
  loading: boolean;
  shownCount: number;
  totalCount: number;
  activeFilterCount: number;
  clearAllFilters: () => void;
  addFormOpen: boolean;
  setAddFormOpen: React.Dispatch<React.SetStateAction<boolean>>;
};

export function AdminFilteredTableToolbar({
  icon,
  heading,
  addButtonLabel,
  loading,
  shownCount,
  totalCount,
  activeFilterCount,
  clearAllFilters,
  addFormOpen,
  setAddFormOpen,
}: AdminFilteredTableToolbarProps) {
  return (
    <div className="admin-table-toolbar">
      <div className="admin-table-toolbar-start">
        <div className="admin-table-toolbar-title">
          <span className="admin-table-toolbar-icon" aria-hidden>
            {icon}
          </span>
          <div>
            <p className="admin-table-toolbar-heading">{heading}</p>
            <p className="admin-table-toolbar-sub">
              {loading
                ? "Syncing records…"
                : `${shownCount} shown · ${totalCount} total records`}
            </p>
          </div>
        </div>
        <div className="admin-table-toolbar-chips">
          <span className="admin-stat-chip">{shownCount} rows</span>
          {activeFilterCount > 0 ? (
            <>
              <span className="admin-stat-chip is-accent">
                {activeFilterCount} filter{activeFilterCount === 1 ? "" : "s"}
              </span>
              <button
                type="button"
                className="admin-stat-chip is-button"
                onClick={clearAllFilters}
              >
                Clear filters
              </button>
            </>
          ) : null}
        </div>
      </div>
      <button
        type="button"
        className={`admin-toolbar-btn${addFormOpen ? " is-active" : ""}`}
        onClick={() => setAddFormOpen((open) => !open)}
        aria-expanded={addFormOpen}
      >
        <span className="admin-toolbar-btn-icon" aria-hidden>
          {addFormOpen ? "×" : "+"}
        </span>
        {addFormOpen ? "Close form" : addButtonLabel}
      </button>
    </div>
  );
}

type AdminFilteredTableCreateFormProps = {
  formFields: AdminField[];
  formGridClass: string;
  createDraft: Record<string, string>;
  setCreateDraft: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  mergeOptions: (field: AdminField) => string[];
  addFieldOption: (fieldKey: string, value: string) => void;
  openOptionManager: (field: AdminField) => void;
  createFormComplete: boolean;
  confirmLoading: boolean;
  onSubmit: (event: React.FormEvent) => void;
};

export function AdminFilteredTableCreateForm({
  formFields,
  formGridClass,
  createDraft,
  setCreateDraft,
  mergeOptions,
  addFieldOption,
  openOptionManager,
  createFormComplete,
  confirmLoading,
  onSubmit,
}: AdminFilteredTableCreateFormProps) {
  return (
    <div className="admin-form-panel">
      <form onSubmit={onSubmit} className="admin-form-panel-inner">
        <div className={`admin-form-panel-grid ${formGridClass}`}>
          {formFields.map((field) => (
            <label key={field.key} className="admin-form-field">
              <span className="admin-label">{field.label}</span>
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
          <div className="admin-form-field admin-form-submit">
            <span className="admin-label">&nbsp;</span>
            <Button
              type="submit"
              className="btn-glow h-10 w-full rounded-xl px-4"
              disabled={!createFormComplete || confirmLoading}
            >
              Add row
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
