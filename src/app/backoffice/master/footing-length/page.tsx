import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { FootingLengthEditor } from "@/components/admin/footing-length-editor";
import { FootingWorkspace } from "@/components/admin/footing-workspace";

export default function AdminFootingLengthPage() {
  return (
    <div className="admin-page-stack">
      <AdminPageHeader
        title="Variables"
        description="Per-column variable values and drivers (LF, SqFt) for materials."
      />
      <FootingWorkspace>
        <FootingLengthEditor />
      </FootingWorkspace>
    </div>
  );
}
