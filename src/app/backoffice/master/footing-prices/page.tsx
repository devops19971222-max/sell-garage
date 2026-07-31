import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { FootingPricesEditor } from "@/components/admin/footing-prices-editor";
import { FootingWorkspace } from "@/components/admin/footing-workspace";

export default function AdminFootingPricesPage() {
  return (
    <div className="admin-page-stack">
      <AdminPageHeader
        title="Footing prices"
        description="Unit prices from the Footings sheet — concrete, rebar, helix piles, delivery, and services."
      />
      <FootingWorkspace>
        <FootingPricesEditor />
      </FootingWorkspace>
    </div>
  );
}
