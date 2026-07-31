"use client";

import {
  AdminFilteredTableEditor,
  type AdminFilteredTableEditorConfig,
} from "@/components/admin/admin-filtered-table-editor";
import {
  formatFootingResourceCellValue,
  useMasterStringOptions,
} from "@/components/admin/footing-resource-editor-shared";
import {
  buildFootingEquipmentFields,
  nextFootingEquipmentSortOrder,
  prepareFootingEquipmentDefaults,
} from "@/constants/footing-equipment-fields";
import { useMemo } from "react";

const ACCENT_PILL_KEYS = [
  "footingType",
  "productCode",
  "structureType",
  "equipmentProduct",
] as const;

function buildConfig(equipmentProductOptions: string[]): AdminFilteredTableEditorConfig {
  const fields = buildFootingEquipmentFields(equipmentProductOptions);
  return {
    apiPath: "/api/backoffice/master/footing-equipment",
    fields,
    formFields: fields,
    tableFields: fields,
    filterFieldKeys: [
      "footingType",
      "productCode",
      "structureType",
      "equipmentProduct",
      "valueDriver",
    ],
    accentPillKeys: [...ACCENT_PILL_KEYS],
    formatCellValue: formatFootingResourceCellValue(ACCENT_PILL_KEYS),
    prepareCreatePayload: (payload, draft, allRows) => {
      const defaults = prepareFootingEquipmentDefaults();
      const scopedRows = allRows.filter(
        (row) =>
          row.footingType === draft.footingType &&
          row.productCode === draft.productCode &&
          row.structureType === draft.structureType,
      );
      return {
        ...payload,
        equipmentProduct: String(payload.equipmentProduct ?? "").trim(),
        valueDriver: String(payload.valueDriver ?? defaults.valueDriver),
        sortOrder: nextFootingEquipmentSortOrder(scopedRows),
      };
    },
    toolbar: {
      icon: "🚜",
      heading: "Equipment",
      loadingTitle: "Loading footing equipment",
      loadingDetail: "Reading footing equipment hour lines from the database…",
      addButtonLabel: "Add line",
      emptyMessage: "No footing equipment lines in the database.",
      filteredEmptyMessage: "No footing equipment lines match the current column filters.",
    },
  };
}

export function FootingEquipmentEditor() {
  // Rows still render via mergeOptions from stored equipmentProduct values if load fails.
  const equipmentProductOptions = useMasterStringOptions(
    "/api/backoffice/master/equipment-products",
    "product",
    "Failed to load equipment products",
    "footing-equipment",
  );

  const config = useMemo(() => buildConfig(equipmentProductOptions), [equipmentProductOptions]);

  return (
    <div className="admin-table-dense">
      <AdminFilteredTableEditor config={config} />
    </div>
  );
}
