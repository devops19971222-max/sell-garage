import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { LaborTimeEstimatesEditor } from "@/components/admin/labor-time-estimates-editor";
import { LaborWorkspace } from "@/components/admin/labor-workspace";

export default function AdminLaborTimeEstimatesPage() {
  return (
    <div className="admin-page-stack">
      <AdminPageHeader
        title="Labor time estimates"
        description="Hours per column, beam, purlin, and S-purlin for each product and structure type from Full_BOM_v3."
      />
      <LaborWorkspace>
        <LaborTimeEstimatesEditor />
      </LaborWorkspace>
    </div>
  );
}
