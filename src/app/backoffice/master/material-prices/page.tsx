import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { MaterialPricesEditor } from "@/components/admin/material-prices-editor";
import { MaterialWorkspace } from "@/components/admin/material-workspace";

export default function AdminMaterialPricesPage() {
  return (
    <div className="admin-page-stack">
      <AdminPageHeader description="Unit prices from the MATERIAL T price table — lookup key for BOM line totals." />
      <MaterialWorkspace>
        <MaterialPricesEditor />
      </MaterialWorkspace>
    </div>
  );
}
