import {
  formatDecimalInput,
  isDecimalDisplayField,
  isHoursField,
  isMoneyField,
  isWeightField,
  type AdminField,
} from "@/components/admin/admin-field-types";
import type { AdminFilteredTableRow } from "@/components/admin/admin-filtered-table-editor-types";

export function rowToDraft(row: AdminFilteredTableRow, fields: AdminField[]) {
  const draft: Record<string, string> = {};
  for (const field of fields) {
    const raw = row[field.key];
    draft[field.key] =
      (isDecimalDisplayField(field) || isHoursField(field)) && raw !== null && raw !== ""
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

export function filterRows(
  rows: AdminFilteredTableRow[],
  filters: Record<string, string[]>,
  filterKeys: readonly string[],
  getFilterValue?: (fieldKey: string, row: AdminFilteredTableRow) => string,
) {
  return rows.filter((row) => {
    for (const key of filterKeys) {
      const selected = filters[key] ?? [];
      if (selected.length > 0) {
        const rowValue = getFilterValue ? getFilterValue(key, row) : String(row[key] ?? "");
        if (!selected.includes(rowValue)) {
          return false;
        }
      }
    }
    return true;
  });
}

export function isNumericField(field: AdminField) {
  return isMoneyField(field) || isWeightField(field) || isHoursField(field);
}

export function emptyFilters(filterFieldKeys: readonly string[]) {
  return Object.fromEntries(filterFieldKeys.map((key) => [key, []])) as Record<string, string[]>;
}
