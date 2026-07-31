import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { EquipmentProductsEditor } from "@/components/admin/equipment-products-editor";
import { EquipmentWorkspace } from "@/components/admin/equipment-workspace";

export default function AdminEquipmentProductsPage() {
  return (
    <div className="admin-page-stack">
      <AdminPageHeader
        title="Equipment rates"
        description="Daily rental, transportation, and fuel rates from the EQUIPMENT RENTAL sheet."
      />
      <EquipmentWorkspace>
        <EquipmentProductsEditor />
      </EquipmentWorkspace>
    </div>
  );
}
