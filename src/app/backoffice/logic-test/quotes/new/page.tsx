import { PortalPageHeader } from "@/components/layout/portal-page-header";
import { QuoteForm } from "@/components/quotes/quote-form";

export default function NewQuotePage() {
  return (
    <div className="grid gap-6">
      <PortalPageHeader
        eyebrow="New quote"
        title="New quote"
        description="Configure dimensions and sections, then save a priced quote to PostgreSQL."
      />
      <QuoteForm />
    </div>
  );
}
