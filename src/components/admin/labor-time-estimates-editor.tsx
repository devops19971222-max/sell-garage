"use client";

import {
  AdminFilteredTableEditor,
  type AdminFilteredTableEditorConfig,
} from "@/components/admin/admin-filtered-table-editor";
import { laborTimeEstimateFields, nextLaborTimeEstimateSortOrder } from "@/constants/labor-time-estimate-fields";

const config: AdminFilteredTableEditorConfig = {
  apiPath: "/api/backoffice/master/labor-time-estimates",
  fields: laborTimeEstimateFields,
  filterFieldKeys: ["productCode", "structureType", "itemKey"],
  accentPillKeys: ["productCode", "structureType"],
  prepareCreatePayload: (payload, _draft, allRows) => ({
    ...payload,
    sortOrder: nextLaborTimeEstimateSortOrder(
      allRows,
      String(payload.productCode),
      String(payload.structureType),
    ),
  }),
  toolbar: {
    icon: "⏱",
    heading: "Time estimates",
    loadingTitle: "Loading time estimates",
    loadingDetail: "Reading hours per column, beam, purlin, and S-purlin…",
    addButtonLabel: "Add estimate",
    emptyMessage: "No time estimates in the database.",
    filteredEmptyMessage: "No time estimates match the current column filters.",
  },
};

export function LaborTimeEstimatesEditor() {
  return (
    <div className="admin-table-dense">
      <AdminFilteredTableEditor config={config} />
    </div>
  );
}
