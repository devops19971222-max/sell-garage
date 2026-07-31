import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { LaborRolesEditor } from "@/components/admin/labor-roles-editor";
import { LaborWorkspace } from "@/components/admin/labor-workspace";

export default function AdminLaborRolesPage() {
  return (
    <div className="admin-page-stack">
      <AdminPageHeader
        title="Labor rates"
        description="Hourly base rates and adders from the LABOR Module Labor Database."
      />
      <LaborWorkspace>
        <LaborRolesEditor />
      </LaborWorkspace>
    </div>
  );
}
