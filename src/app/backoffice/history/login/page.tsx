import { PortalLoginHistorySummary } from "@/components/portal/portal-login-history-summary";
import { PortalLoginHistoryTable } from "@/components/portal/portal-login-history-table";
import { loadPortalLoginHistoryRows } from "@/server/portal/history-page-data";

export default async function HistoryLoginPage() {
  const loginRows = await loadPortalLoginHistoryRows();

  return (
    <div className="admin-page-stack login-attempts-page">
      <PortalLoginHistorySummary rows={loginRows} />
      <PortalLoginHistoryTable rows={loginRows} />
    </div>
  );
}
