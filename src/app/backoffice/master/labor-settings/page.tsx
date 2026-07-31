import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { LaborConfigForm } from "@/components/admin/labor-config-form";
import { LaborWorkspace } from "@/components/admin/labor-workspace";

export default function AdminLaborSettingsPage() {
  return (
    <div className="admin-page-stack">
      <AdminPageHeader
        title="Labor constraints"
        description="Worker limits, hours per day, and supervisor add-on rates from the LABOR Module."
      />
      <LaborWorkspace>
        <LaborConfigForm />
      </LaborWorkspace>
    </div>
  );
}
