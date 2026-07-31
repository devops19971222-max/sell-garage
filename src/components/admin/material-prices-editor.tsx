import {
  AdminFilteredTableEditor,
  type AdminFilteredTableEditorConfig,
} from "@/components/admin/admin-filtered-table-editor";
import { materialPriceFields } from "@/constants/material-price-fields";

const config: AdminFilteredTableEditorConfig = {
  apiPath: "/api/backoffice/master/material-prices",
  fields: materialPriceFields,
  filterFieldKeys: ["productCode", "type", "material", "structure", "measure"],
  accentPillKeys: ["productCode", "type"],
  formGridClass: "",
  toolbar: {
    icon: "$",
    heading: "Price database",
    loadingTitle: "Loading prices",
    loadingDetail: "Reading unit prices from the MATERIAL T table…",
    addButtonLabel: "Add price",
    emptyMessage: "No prices in the database.",
    filteredEmptyMessage: "No prices match the current column filters.",
  },
};

export function MaterialPricesEditor() {
  return (
    <div className="admin-table-dense">
      <AdminFilteredTableEditor config={config} />
    </div>
  );
}
