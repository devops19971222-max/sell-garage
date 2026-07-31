import {
  AdminFilteredTableEditor,
  type AdminFilteredTableEditorConfig,
} from "@/components/admin/admin-filtered-table-editor";
import { footingPriceFields } from "@/constants/footing-price-fields";

const config: AdminFilteredTableEditorConfig = {
  apiPath: "/api/backoffice/master/footing-prices",
  fields: footingPriceFields,
  filterFieldKeys: ["footingType", "productCode", "structureType", "material", "structure", "measure"],
  accentPillKeys: ["footingType", "productCode"],
  toolbar: {
    icon: "$",
    heading: "Price database",
    loadingTitle: "Loading prices",
    loadingDetail: "Reading unit prices from the Footings sheet…",
    addButtonLabel: "Add price",
    emptyMessage: "No prices in the database.",
    filteredEmptyMessage: "No prices match the current column filters.",
  },
};

export function FootingPricesEditor() {
  return (
    <div className="admin-table-dense">
      <AdminFilteredTableEditor config={config} />
    </div>
  );
}
