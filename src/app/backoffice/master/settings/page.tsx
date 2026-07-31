import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { SettingsForm } from "@/components/admin/settings-form";

export default function AdminSettingsPage() {
  return (
    <div className="grid gap-6">
      <AdminPageHeader
        title="Quote settings"
        description="Margin, benchmarks, and labor constants from the Quote and Labor sheets."
      />
      <SettingsForm />
    </div>
  );
}
