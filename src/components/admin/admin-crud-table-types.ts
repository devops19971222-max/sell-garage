import type { AdminField } from "@/components/admin/admin-field-types";

export type AdminCrudRow = Record<string, string | number | null>;

export type AdminCrudPendingAction =
  | { type: "add" }
  | { type: "save"; id: string }
  | { type: "delete"; id: string };

export type AdminCrudTableProps = {
  title: string;
  apiPath: string;
  fields: AdminField[];
  idKey?: string;
};

export const ADMIN_CRUD_CONFIRM_COPY: Record<
  AdminCrudPendingAction["type"],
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
