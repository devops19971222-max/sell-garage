import { BackofficeDashboard } from "@/components/admin/backoffice-dashboard";
import { requireBackofficeAuth } from "@/lib/admin-auth";

export default async function BackofficeIndexPage() {
  await requireBackofficeAuth();
  return <BackofficeDashboard />;
}
