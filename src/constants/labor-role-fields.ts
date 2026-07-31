import type { AdminField } from "@/domain/admin-field";

export const LABOR_ROLES = [
  "Field Worker",
  "Superviser",
  "Project Manager",
  "PrevailWage Adder",
  "PerDiem Adder",
] as const;

export const LABOR_METRICS = ["hour"] as const;

export const laborRoleFields: AdminField[] = [
  {
    key: "role",
    label: "Role",
    type: "select",
    options: [...LABOR_ROLES],
    allowAddNew: true,
  },
  {
    key: "rateUsd",
    label: "Base rate ($)",
    type: "number",
  },
  {
    key: "metric",
    label: "Metric",
    type: "select",
    options: [...LABOR_METRICS],
    allowAddNew: true,
  },
];

export function nextLaborRoleSortOrder(rows: Array<{ sortOrder?: number | null }>) {
  if (rows.length === 0) return 0;
  return Math.max(...rows.map((row) => Number(row.sortOrder ?? 0))) + 1;
}
