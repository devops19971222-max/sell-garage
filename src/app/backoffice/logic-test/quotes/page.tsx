import { QuotesTable } from "@/components/quotes/quotes-table";
import type { QuoteListItem } from "@/domain/quote-list";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { serializeQuotesForList } from "@/lib/quote-list";
import { LOGIC_TEST_PREFIX } from "@/lib/backoffice-sections";
import { listQuotes } from "@/server/quotes/quote.repository";
import Link from "next/link";

export default async function LogicTestQuotesPage() {
  let quotes: QuoteListItem[] = [];

  try {
    quotes = serializeQuotesForList(await listQuotes({ scope: "internal" }));
  } catch {
    quotes = [];
  }

  return (
    <div className="admin-page-stack">
      <AdminPageHeader
        description="Internal back-office quotes used to validate pricing logic against master data."
        action={
          <Link href={`${LOGIC_TEST_PREFIX}/quotes/new`} className="admin-toolbar-btn">
            New test quote
          </Link>
        }
      />

      <QuotesTable
        initialQuotes={quotes}
        detailPathPrefix={`${LOGIC_TEST_PREFIX}/quotes`}
        emptyTitle="No test quotes yet"
        emptyDescription="Create a test quote after seeding master data with npm run db:import-excel."
      />
    </div>
  );
}
