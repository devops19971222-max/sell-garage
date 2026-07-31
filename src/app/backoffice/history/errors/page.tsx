import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { UnexpectedErrorHistoryTable } from "@/components/portal/unexpected-error-history-table";
import { loadUnexpectedErrorHistoryRows } from "@/server/portal/history-page-data";

export const dynamic = "force-dynamic";

export default async function HistoryUnexpectedErrorsPage() {
  const errorRows = await loadUnexpectedErrorHistoryRows();

  return (
    <div className="admin-page-stack">
      <AdminPageHeader description="Unexpected server and API failures." />
      <UnexpectedErrorHistoryTable
        key={errorRows[0]?.id ?? "empty"}
        rows={errorRows}
      />
    </div>
  );
}
