import type { AdminField } from "@/domain/admin-field";

type Row = Record<string, string | number | null>;

export type AdminSelectOptionsState = Record<string, string[]>;

export function getRowFieldValue(fieldKey: string, row: Row) {
  return String(row[fieldKey] ?? "").trim();
}

export function listAllFieldOptions(
  field: AdminField,
  rows: Row[],
  extraOptions: AdminSelectOptionsState,
  getFieldValue: (fieldKey: string, row: Row) => string = getRowFieldValue,
) {
  const base = field.options ?? [];
  const fromRows =
    field.includeRowOptions === false
      ? []
      : rows
          .map((row) => getFieldValue(field.key, row))
          .filter(Boolean);
  const extra = extraOptions[field.key] ?? [];

  return [...new Set([...base, ...fromRows, ...extra])].sort((a, b) => a.localeCompare(b));
}

export function mergeFieldOptions(
  field: AdminField,
  rows: Row[],
  extraOptions: AdminSelectOptionsState,
  hiddenOptions: AdminSelectOptionsState = {},
  getFieldValue: (fieldKey: string, row: Row) => string = getRowFieldValue,
) {
  const hidden = new Set(hiddenOptions[field.key] ?? []);
  const excluded = new Set(field.excludeOptions ?? []);
  return listAllFieldOptions(field, rows, extraOptions, getFieldValue).filter(
    (option) => !hidden.has(option) && !excluded.has(option),
  );
}

export function countFieldOptionUsage(
  fieldKey: string,
  value: string,
  rows: Row[],
  getFieldValue: (fieldKey: string, row: Row) => string = getRowFieldValue,
) {
  const normalized = value.trim();
  return rows.filter((row) => getFieldValue(fieldKey, row) === normalized).length;
}

export function isBaseFieldOption(field: AdminField, value: string) {
  return (field.options ?? []).includes(value.trim());
}
