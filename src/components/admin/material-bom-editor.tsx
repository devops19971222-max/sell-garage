"use client";

import {
  AdminFilteredTableEditor,
  type AdminFilteredTableEditorConfig,
} from "@/components/admin/admin-filtered-table-editor";
import { formatWeightDisplay, type AdminField } from "@/components/admin/admin-field-types";
import {
  materialBomContextFields,
  nextBomSortOrder,
  resolveMaterialKeyFromComponent,
} from "@/constants/material-bom-fields";
import { MATERIAL_QUANTITY_DRIVER_LABELS } from "@/constants/material-quantity-drivers";
import { defaultQuantityDriverForComponent } from "@/lib/material-quantity-drivers";
import { useMemo, type ReactNode } from "react";

function formatCellValue(field: AdminField, value: string | number | null): ReactNode {
  if (value === null || value === "") return "—";

  if (field.type === "number" && typeof value === "number") {
    if (field.key === "lengthLf") {
      return <span className="admin-cell-numeric">{formatWeightDisplay(value)}</span>;
    }
    return value.toLocaleString("en-US");
  }

  if (field.type === "select" || field.key === "component") {
    const accentKeys = new Set(["productCode", "structureType"]);
    const display =
      field.key === "quantityDriver"
        ? MATERIAL_QUANTITY_DRIVER_LABELS[
            String(value) as keyof typeof MATERIAL_QUANTITY_DRIVER_LABELS
          ] ?? String(value)
        : String(value);
    return (
      <span className={`admin-cell-pill${accentKeys.has(field.key) ? " is-accent" : ""}`}>
        {display}
      </span>
    );
  }

  return String(value);
}

function applyBomDefaults(payload: Record<string, string | number>) {
  const component = String(payload.component ?? "");
  return {
    ...payload,
    materialKey: resolveMaterialKeyFromComponent(component),
    quantityDriver:
      String(payload.quantityDriver ?? "").trim() ||
      defaultQuantityDriverForComponent(component),
  };
}

export function MaterialBomEditor() {
  const config: AdminFilteredTableEditorConfig = useMemo(
    () => ({
      apiPath: "/api/backoffice/master/material-bom",
      fields: materialBomContextFields,
      formFields: materialBomContextFields,
      tableFields: materialBomContextFields,
      filterFieldKeys: ["productCode", "structureType", "component", "quantityDriver"],
      accentPillKeys: ["productCode", "structureType"],
      formatCellValue,
      prepareCreatePayload: (payload, draft, allRows) => {
        const scopedRows = allRows.filter(
          (row) =>
            row.productCode === draft.productCode &&
            row.structureType === draft.structureType,
        );
        return {
          ...applyBomDefaults(payload),
          sortOrder: nextBomSortOrder(scopedRows),
        };
      },
      prepareUpdatePayload: (payload) => applyBomDefaults(payload),
      toolbar: {
        icon: "≡",
        heading: "BOM database",
        loadingTitle: "Loading BOM",
        loadingDetail: "Reading bill of materials lines from the database…",
        addButtonLabel: "Add line",
        emptyMessage: "No BOM lines in the database.",
        filteredEmptyMessage: "No BOM lines match the current column filters.",
      },
    }),
    [],
  );

  return (
    <div className="admin-table-dense">
      <AdminFilteredTableEditor config={config} />
    </div>
  );
}
