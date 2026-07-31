import { PortalQuoteManagementSummary } from "@/components/portal/portal-quote-management-summary";
import { PortalQuoteManagementTable } from "@/components/portal/portal-quote-management-table";
import type { QuoteListItem } from "@/domain/quote-list";
import { serializeQuotesForList } from "@/lib/quote-list";
import { listQuotes } from "@/server/quotes/quote.repository";

export default async function PortalQuotesPage() {
  let quotes: QuoteListItem[] = [];

  try {
    quotes = serializeQuotesForList(await listQuotes({ scope: "portal" }));
  } catch {
    quotes = [];
  }

  const summaryRows = quotes
    .filter((quote): quote is QuoteListItem & { createdAt: string } => Boolean(quote.createdAt))
    .map((quote) => ({
      status: quote.status,
      createdAt: quote.createdAt,
    }));

  return (
    <div className="admin-page-stack login-attempts-page">
      <PortalQuoteManagementSummary quotes={summaryRows} />
      <PortalQuoteManagementTable quotes={quotes} />
    </div>
  );
}
