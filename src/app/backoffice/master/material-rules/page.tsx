import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { MaterialRulesEditor } from "@/components/admin/material-rules-editor";
import { MaterialWorkspace } from "@/components/admin/material-workspace";

export default function AdminMaterialRulesPage() {
  return (
    <div className="admin-page-stack">
      <AdminPageHeader
        title="Material quantity rules"
        description="Global component quantity rules, derived parking formulas, and length constants."
      />
      <MaterialWorkspace>
        <MaterialRulesEditor />
      </MaterialWorkspace>
    </div>
  );
}
