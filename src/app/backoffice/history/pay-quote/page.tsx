import { PortalPaymentHistorySummary } from "@/components/portal/portal-payment-history-summary";
import { PortalPaymentHistoryTable } from "@/components/portal/portal-payment-history-table";
import { loadPortalPaymentHistoryRows } from "@/server/portal/history-page-data";

export default async function HistoryPayQuotePage() {
  const paymentRows = await loadPortalPaymentHistoryRows();

  return (
    <div className="admin-page-stack login-attempts-page">
      <PortalPaymentHistorySummary rows={paymentRows} />
      <PortalPaymentHistoryTable rows={paymentRows} showActions={false} />
    </div>
  );
}
