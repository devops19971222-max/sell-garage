import { MaterialBomEditor } from "@/components/admin/material-bom-editor";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { MaterialWorkspace } from "@/components/admin/material-workspace";

export default function AdminMaterialBomPage() {
  return (
    <div className="admin-page-stack">
      <AdminPageHeader
        title="Material BOM"
        description="Bill of materials per product and structure type — quantity per column × length (LF) × unit price."
      />
      <MaterialWorkspace>
        <MaterialBomEditor />
      </MaterialWorkspace>
    </div>
  );
}
