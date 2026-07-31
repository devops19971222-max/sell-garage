import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { FootingBomEditor } from "@/components/admin/footing-bom-editor";
import { FootingWorkspace } from "@/components/admin/footing-workspace";

export default function AdminFootingBomPage() {
  return (
    <div className="admin-page-stack">
      <AdminPageHeader
        title="Quantity (in Number)"
        description="BOM quantities and drivers (Per column, Per working day, Hours per column) by footing type, model, and structure."
      />
      <FootingWorkspace>
        <FootingBomEditor />
      </FootingWorkspace>
    </div>
  );
}
