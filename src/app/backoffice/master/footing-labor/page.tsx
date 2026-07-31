import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { FootingLaborEditor } from "@/components/admin/footing-labor-editor";
import { FootingWorkspace } from "@/components/admin/footing-workspace";

export default function AdminFootingLaborPage() {
  return (
    <div className="admin-page-stack">
      <AdminPageHeader
        title="Labor"
        description="Footing field labor hours per column. Hourly rates are managed under Admin → Labor."
      />
      <FootingWorkspace>
        <FootingLaborEditor />
      </FootingWorkspace>
    </div>
  );
}
