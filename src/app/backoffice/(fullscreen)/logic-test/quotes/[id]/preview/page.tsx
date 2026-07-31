import { QuoteProposalPreviewPage } from "@/components/quotes/quote-proposal-preview-page";
import { LOGIC_TEST_PREFIX, PORTAL_MGMT_PREFIX } from "@/lib/backoffice-sections";
import { getQuoteById } from "@/server/quotes/quote.repository";
import { notFound } from "next/navigation";

export default async function QuotePreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const quote = await getQuoteById(id);

  if (!quote) {
    notFound();
  }

  const backHref = quote.userId
    ? `${PORTAL_MGMT_PREFIX}/quotes/${quote.id}`
    : `${LOGIC_TEST_PREFIX}/quotes/${quote.id}`;

  return (
    <QuoteProposalPreviewPage
      quoteId={quote.id}
      reference={quote.reference}
      backHref={backHref}
    />
  );
}
