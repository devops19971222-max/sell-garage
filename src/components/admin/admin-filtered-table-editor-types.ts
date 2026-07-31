import type { AdminField } from "@/components/admin/admin-field-types";
import type { ReactNode } from "react";

export type AdminFilteredTableRow = Record<string, string | number | null>;

export type AdminFilteredTablePendingAction =
  | { type: "add" }
  | { type: "save"; id: string }
  | { type: "delete"; id: string };

export type AdminFilteredTableEditorConfig = {
  apiPath: string;
  fields: AdminField[];
  filterFieldKeys: readonly string[];
  accentPillKeys?: readonly string[];
  formFields?: AdminField[];
  tableFields?: AdminField[];
  formGridClass?: string;
  formatCellValue?: (field: AdminField, value: string | number | null) => ReactNode;
  prepareCreatePayload?: (
    payload: Record<string, string | number>,
    draft: Record<string, string>,
    allRows: AdminFilteredTableRow[],
  ) => Record<string, string | number>;
  prepareUpdatePayload?: (
    payload: Record<string, string | number>,
    draft: Record<string, string>,
  ) => Record<string, string | number>;
  prepareFormDraft?: (
    row: AdminFilteredTableRow,
    draft: Record<string, string>,
  ) => Record<string, string>;
  getFilterValue?: (fieldKey: string, row: AdminFilteredTableRow) => string;
  toolbar: {
    icon: string;
    heading: string;
    loadingTitle: string;
    loadingDetail: string;
    addButtonLabel: string;
    emptyMessage: string;
    filteredEmptyMessage: string;
  };
};

export const ADMIN_FILTERED_TABLE_CONFIRM_COPY: Record<
  AdminFilteredTablePendingAction["type"],
  { title: string; description: string; confirmLabel: string; variant: "danger" | "primary" }
> = {
  add: {
    title: "Add this row?",
    description: "This will save the new entry to the database.",
    confirmLabel: "Add row",
    variant: "primary",
  },
  save: {
    title: "Save changes?",
    description: "This will update the record in the database.",
    confirmLabel: "Save",
    variant: "primary",
  },
  delete: {
    title: "Delete this row?",
    description: "This removes the record from the database. This action cannot be undone.",
    confirmLabel: "Delete",
    variant: "danger",
  },
};
