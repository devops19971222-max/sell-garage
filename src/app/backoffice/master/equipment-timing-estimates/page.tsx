import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { EquipmentTimingEstimatesEditor } from "@/components/admin/equipment-timing-estimates-editor";
import { EquipmentWorkspace } from "@/components/admin/equipment-workspace";

export default function AdminEquipmentTimingEstimatesPage() {
  return (
    <div className="admin-page-stack">
      <AdminPageHeader
        title="Equipment time estimates"
        description="Hours per component for each equipment type, scoped by product and structure type."
      />
      <EquipmentWorkspace>
        <EquipmentTimingEstimatesEditor />
      </EquipmentWorkspace>
    </div>
  );
}
