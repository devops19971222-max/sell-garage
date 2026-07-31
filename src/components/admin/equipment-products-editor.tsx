"use client";

import {
  AdminFilteredTableEditor,
  type AdminFilteredTableEditorConfig,
} from "@/components/admin/admin-filtered-table-editor";
import {
  formatWeightDisplay,
  isHoursField,
  isMoneyField,
  isWeightField,
  type AdminField,
} from "@/components/admin/admin-field-types";
import { equipmentProductFields } from "@/constants/equipment-product-fields";
import type { ReactNode } from "react";

function formatCellValue(field: AdminField, value: string | number | null): ReactNode {
  if (field.key === "product") {
    const label = String(value ?? "").trim();
    if (!label) {
      return <span className="admin-cell-pill is-accent text-muted">Missing product</span>;
    }
    return <span className="admin-cell-pill is-accent">{label}</span>;
  }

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
  }

  if (field.type === "select") {
    return <span className="admin-cell-pill">{String(value)}</span>;
  }

  return String(value);
}

const config: AdminFilteredTableEditorConfig = {
  apiPath: "/api/backoffice/master/equipment-products",
  fields: equipmentProductFields,
  filterFieldKeys: ["product", "metric"],
  accentPillKeys: ["product"],
  formatCellValue,
  toolbar: {
    icon: "$",
    heading: "Equipment database",
    loadingTitle: "Loading equipment rates",
    loadingDetail: "Reading daily rental, transportation, and fuel rates…",
    addButtonLabel: "Add rate",
    emptyMessage: "No equipment rates in the database.",
    filteredEmptyMessage: "No equipment rates match the current column filters.",
  },
};

export function EquipmentProductsEditor() {
  return <AdminFilteredTableEditor config={config} />;
}
