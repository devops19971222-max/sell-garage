"use client";

import {
  AdminFilteredTableEditor,
  type AdminFilteredTableEditorConfig,
} from "@/components/admin/admin-filtered-table-editor";
import { formatWeightDisplay, type AdminField } from "@/components/admin/admin-field-types";
import {
  footingLengthFields,
  nextFootingSortOrder,
  prepareFootingLengthDefaults,
  resolveFootingMaterialKeyFromComponent,
} from "@/constants/footing-bom-fields";
import { FOOTING_VALUE_DRIVER_LABELS } from "@/constants/footing-drivers";
import type { ReactNode } from "react";

function formatCellValue(field: AdminField, value: string | number | null): ReactNode {
  if (value === null || value === "") return "—";

  if (field.key === "lengthLf" && typeof value === "number") {
    return <span className="admin-cell-numeric">{formatWeightDisplay(value)}</span>;
  }

  if (field.key === "valueDriver" && typeof value === "string") {
    const label = FOOTING_VALUE_DRIVER_LABELS[value as keyof typeof FOOTING_VALUE_DRIVER_LABELS];
    return <span className="admin-cell-pill">{label ?? value}</span>;
  }

  const accentKeys = new Set(["footingType", "productCode", "structureType", "component"]);

  if (field.type === "select" || accentKeys.has(field.key)) {
    return (
      <span className={`admin-cell-pill${accentKeys.has(field.key) ? " is-accent" : ""}`}>
        {String(value)}
      </span>
    );
  }

  return String(value);
}

const config: AdminFilteredTableEditorConfig = {
  apiPath: "/api/backoffice/master/footing-length",
  fields: footingLengthFields,
  formFields: footingLengthFields,
  tableFields: footingLengthFields,
  filterFieldKeys: ["footingType", "productCode", "structureType", "component", "valueDriver"],
  accentPillKeys: ["footingType", "productCode", "structureType", "component"],
  formatCellValue,
  prepareCreatePayload: (payload, draft, allRows) => {
    const component = String(payload.component ?? "");
    const defaults = prepareFootingLengthDefaults(component);
    const scopedRows = allRows.filter(
      (row) =>
        row.footingType === draft.footingType &&
        row.productCode === draft.productCode &&
        row.structureType === draft.structureType,
    );

    return {
      ...payload,
      materialKey: resolveFootingMaterialKeyFromComponent(component),
      valueDriver: String(payload.valueDriver ?? defaults.valueDriver),
      inputTarget: defaults.inputTarget,
      sortOrder: nextFootingSortOrder(scopedRows),
    };
  },
  prepareUpdatePayload: (payload) => ({
    ...payload,
    materialKey: resolveFootingMaterialKeyFromComponent(String(payload.component ?? "")),
    inputTarget: prepareFootingLengthDefaults(String(payload.component ?? "")).inputTarget,
  }),
  toolbar: {
    icon: "↔",
    heading: "Variables",
    loadingTitle: "Loading variables",
    loadingDetail: "Per-column values and drivers for footing materials.",
    addButtonLabel: "Add line",
    emptyMessage: "No variable lines in the database.",
    filteredEmptyMessage: "No variable lines match the current column filters.",
  },
};

export function FootingLengthEditor() {
  return (
    <div className="admin-table-dense">
      <AdminFilteredTableEditor config={config} />
    </div>
  );
}
