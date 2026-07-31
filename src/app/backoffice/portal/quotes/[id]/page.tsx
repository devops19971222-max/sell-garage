import { QuoteSummary } from "@/components/quotes/quote-summary";
import { calculateQuoteBreakdownsForBuildings } from "@/server/quotes/quote-pricing.service";
import { getQuoteById } from "@/server/quotes/quote.repository";
import { notFound } from "next/navigation";

export default async function PortalQuoteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let quote: Awaited<ReturnType<typeof getQuoteById>> = null;
  let buildingBreakdowns: Awaited<ReturnType<typeof calculateQuoteBreakdownsForBuildings>> = {};

  try {
    quote = await getQuoteById(id);
    if (quote) {
      if (!quote.userId) {
        notFound();
      }
      buildingBreakdowns = await calculateQuoteBreakdownsForBuildings(quote);
    }
  } catch {
    quote = null;
    buildingBreakdowns = {};
  }

  if (!quote) {
    notFound();
  }

  return <QuoteSummary quote={quote} buildingBreakdowns={buildingBreakdowns} />;
}
