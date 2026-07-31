import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { FootingEquipmentEditor } from "@/components/admin/footing-equipment-editor";
import { FootingWorkspace } from "@/components/admin/footing-workspace";

export default function AdminFootingEquipmentPage() {
  return (
    <div className="admin-page-stack">
      <AdminPageHeader
        title="Equipment"
        description="Footing equipment hours per column. Rental rates and timing are managed under Admin → Equipment."
      />
      <FootingWorkspace>
        <FootingEquipmentEditor />
      </FootingWorkspace>
    </div>
  );
}
