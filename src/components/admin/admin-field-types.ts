import type { AdminField } from "@/domain/admin-field";

export type { AdminField } from "@/domain/admin-field";

export function isMoneyField(field: AdminField) {
  const key = field.key.toLowerCase();
  return (
    field.type === "number" &&
    (key.includes("price") || key.includes("cost") || key.includes("rate"))
  );
}

export function isHoursField(field: AdminField) {
  const key = field.key.toLowerCase();
  return field.type === "number" && key.includes("hours");
}

export function isWeightField(field: AdminField) {
  const key = field.key.toLowerCase();
  return field.type === "number" && key.includes("weight");
}

export function isDecimalDisplayField(field: AdminField) {
  return isMoneyField(field) || isWeightField(field);
}

export function formatWeightDisplay(value: string | number | null | undefined) {
  if (value === null || value === undefined || value === "") return "";
  const num = typeof value === "number" ? value : Number(String(value).trim());
  if (Number.isNaN(num)) return String(value);
  return num.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatDecimalInput(value: string | number | null | undefined) {
  if (value === null || value === undefined || value === "") return "";
  const num = typeof value === "number" ? value : Number(String(value).trim());
  if (Number.isNaN(num)) return String(value);
  return num.toFixed(2);
}

export function formatMoneyInput(value: string | number | null | undefined) {
  return formatDecimalInput(value);
}
