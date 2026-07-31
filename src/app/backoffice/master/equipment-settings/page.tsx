import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { EquipmentConfigForm } from "@/components/admin/equipment-config-form";
import { EquipmentWorkspace } from "@/components/admin/equipment-workspace";

export default function AdminEquipmentSettingsPage() {
  return (
    <div className="admin-page-stack">
      <AdminPageHeader
        title="Equipment constants"
        description="Job limits and fleet constants for equipment types that have rates in the database."
      />
      <EquipmentWorkspace>
        <EquipmentConfigForm />
      </EquipmentWorkspace>
    </div>
  );
}
