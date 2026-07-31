"use client";

import {
  AdminFilteredTableEditor,
  type AdminFilteredTableEditorConfig,
} from "@/components/admin/admin-filtered-table-editor";
import { type AdminField } from "@/components/admin/admin-field-types";
import {
  footingBomFields,
  nextFootingSortOrder,
  prepareFootingBomDefaults,
  resolveFootingMaterialKeyFromComponent,
} from "@/constants/footing-bom-fields";
import { FOOTING_QUANTITY_DRIVER_LABELS } from "@/constants/footing-drivers";
import { useMemo, type ReactNode } from "react";

function formatCellValue(field: AdminField, value: string | number | null): ReactNode {
  if (value === null || value === "") return "—";

  if (field.type === "number" && typeof value === "number") {
    return value.toLocaleString("en-US");
  }

  if (field.key === "quantityDriver" && typeof value === "string") {
    const label = FOOTING_QUANTITY_DRIVER_LABELS[value as keyof typeof FOOTING_QUANTITY_DRIVER_LABELS];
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

export function FootingBomEditor() {
  const config: AdminFilteredTableEditorConfig = useMemo(
    () => ({
      apiPath: "/api/backoffice/master/footing-bom",
      fields: footingBomFields,
      formFields: footingBomFields,
      tableFields: footingBomFields,
      filterFieldKeys: ["footingType", "productCode", "structureType", "component", "quantityDriver"],
      accentPillKeys: ["footingType", "productCode", "structureType", "component"],
      formatCellValue,
      prepareCreatePayload: (payload, draft, allRows) => {
        const component = String(payload.component ?? "");
        const defaults = prepareFootingBomDefaults(component);
        const scopedRows = allRows.filter(
          (row) =>
            row.footingType === draft.footingType &&
            row.productCode === draft.productCode &&
            row.structureType === draft.structureType,
        );
        return {
          ...payload,
          materialKey: resolveFootingMaterialKeyFromComponent(component),
          quantityDriver: String(payload.quantityDriver ?? defaults.quantityDriver),
          sortOrder: nextFootingSortOrder(scopedRows),
          lengthLf: 1,
        };
      },
      prepareUpdatePayload: (payload) => ({
        ...payload,
        materialKey: resolveFootingMaterialKeyFromComponent(String(payload.component ?? "")),
      }),
      toolbar: {
        icon: "≡",
        heading: "Quantity (in Number)",
        loadingTitle: "Loading quantities",
        loadingDetail: "Reading footing quantity lines from the database…",
        addButtonLabel: "Add line",
        emptyMessage: "No quantity lines in the database.",
        filteredEmptyMessage: "No quantity lines match the current column filters.",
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
