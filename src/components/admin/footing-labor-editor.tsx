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
  buildFootingLaborFields,
  nextFootingLaborSortOrder,
  prepareFootingLaborDefaults,
} from "@/constants/footing-labor-fields";
import { useMemo } from "react";

const ACCENT_PILL_KEYS = [
  "footingType",
  "productCode",
  "structureType",
  "laborRole",
] as const;

function buildConfig(laborRoleOptions: string[]): AdminFilteredTableEditorConfig {
  const fields = buildFootingLaborFields(laborRoleOptions);
  return {
    apiPath: "/api/backoffice/master/footing-labor",
    fields,
    formFields: fields,
    tableFields: fields,
    filterFieldKeys: ["footingType", "productCode", "structureType", "laborRole", "valueDriver"],
    accentPillKeys: [...ACCENT_PILL_KEYS],
    formatCellValue: formatFootingResourceCellValue(ACCENT_PILL_KEYS),
    prepareCreatePayload: (payload, draft, allRows) => {
      const defaults = prepareFootingLaborDefaults();
      const scopedRows = allRows.filter(
        (row) =>
          row.footingType === draft.footingType &&
          row.productCode === draft.productCode &&
          row.structureType === draft.structureType,
      );
      return {
        ...payload,
        laborRole: String(payload.laborRole ?? defaults.laborRole).trim(),
        valueDriver: String(payload.valueDriver ?? defaults.valueDriver),
        sortOrder: nextFootingLaborSortOrder(scopedRows),
      };
    },
    toolbar: {
      icon: "👷",
      heading: "Labor",
      loadingTitle: "Loading footing labor",
      loadingDetail: "Reading footing labor hour lines from the database…",
      addButtonLabel: "Add line",
      emptyMessage: "No footing labor lines in the database.",
      filteredEmptyMessage: "No footing labor lines match the current column filters.",
    },
  };
}

export function FootingLaborEditor() {
  // Rows still render via mergeOptions from stored laborRole values if load fails.
  const laborRoleOptions = useMasterStringOptions(
    "/api/backoffice/master/labor-roles",
    "role",
    "Failed to load labor roles",
    "footing-labor",
  );

  const config = useMemo(() => buildConfig(laborRoleOptions), [laborRoleOptions]);

  return (
    <div className="admin-table-dense">
      <AdminFilteredTableEditor config={config} />
    </div>
  );
}
