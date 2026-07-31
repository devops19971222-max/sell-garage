import {
  formatWeightDisplay,
  isHoursField,
  isMoneyField,
  isWeightField,
  type AdminField,
} from "@/components/admin/admin-field-types";
import type { ReactNode } from "react";

export function formatDefaultAdminCellValue(
  field: AdminField,
  value: string | number | null,
  accentKeySet: Set<string>,
): ReactNode {
  if (value === null || value === "") return "—";

  if (field.type === "number" && typeof value === "number") {
    if (isMoneyField(field)) {
      return (
        <span className="admin-cell-money">
          ${value.toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </span>
      );
    }
    if (isWeightField(field)) {
      return <span className="admin-cell-numeric">{formatWeightDisplay(value)}</span>;
    }
    if (isHoursField(field)) {
      return (
        <span className="admin-cell-numeric">
          {value.toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </span>
      );
    }
    return value.toLocaleString("en-US");
  }

  if (field.type === "select") {
    return (
      <span className={`admin-cell-pill${accentKeySet.has(field.key) ? " is-accent" : ""}`}>
        {String(value)}
      </span>
    );
  }

  return String(value);
}
