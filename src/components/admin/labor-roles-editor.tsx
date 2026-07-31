"use client";

import {
  AdminFilteredTableEditor,
  type AdminFilteredTableEditorConfig,
} from "@/components/admin/admin-filtered-table-editor";
import { laborRoleFields, nextLaborRoleSortOrder } from "@/constants/labor-role-fields";

const config: AdminFilteredTableEditorConfig = {
  apiPath: "/api/backoffice/master/labor-roles",
  fields: laborRoleFields,
  filterFieldKeys: ["role", "metric"],
  accentPillKeys: ["role"],
  prepareCreatePayload: (payload, _draft, allRows) => ({
    ...payload,
    sortOrder: nextLaborRoleSortOrder(allRows),
  }),
  toolbar: {
    icon: "$",
    heading: "Labor database",
    loadingTitle: "Loading labor rates",
    loadingDetail: "Reading hourly rates and adders from the labor module…",
    addButtonLabel: "Add rate",
    emptyMessage: "No labor rates in the database.",
    filteredEmptyMessage: "No labor rates match the current column filters.",
  },
};

export function LaborRolesEditor() {
  return (
    <div className="admin-table-dense">
      <AdminFilteredTableEditor config={config} />
    </div>
  );
}
