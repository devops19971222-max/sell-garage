import {
  formatDecimalInput,
  isHoursField,
  isMoneyField,
  type AdminField,
} from "@/components/admin/admin-field-types";
import type { AdminCrudRow } from "@/components/admin/admin-crud-table-types";

export function rowToDraft(row: AdminCrudRow, fields: AdminField[]) {
  const draft: Record<string, string> = {};
  for (const field of fields) {
    const raw = row[field.key];
    draft[field.key] =
      (isMoneyField(field) || isHoursField(field)) && raw !== null && raw !== ""
        ? formatDecimalInput(raw)
        : String(raw ?? "");
  }
  return draft;
}

export function draftToPayload(draft: Record<string, string>, fields: AdminField[]) {
  const payload: Record<string, string | number> = {};
  for (const field of fields) {
    const raw = draft[field.key] ?? "";
    payload[field.key] = field.type === "number" ? Number(raw) : raw;
  }
  return payload;
}

export function formatCellValue(field: AdminField, value: string | number | null) {
  if (value === null || value === "") return "—";

  if (field.type === "number" && typeof value === "number") {
    if (isMoneyField(field)) {
      return `$${value.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;
    }
    if (isHoursField(field)) {
      return value.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    }
    return value.toLocaleString("en-US");
  }

  return String(value);
}
