import { db } from "@/lib/db";
import { quoteStatusUpdateData } from "@/server/quotes/quote-status";

/** After deposit succeeds, promote SIGNED → ACCEPTED. */
export async function promoteQuoteToAcceptedAfterDeposit(quoteId: string) {
  const quote = await db.quote.findUnique({
    where: { id: quoteId },
    select: { id: true, status: true, acceptedAt: true },
  });

  if (!quote || quote.status !== "SIGNED") {
    return quote;
  }

  return db.quote.update({
    where: { id: quote.id },
    data: quoteStatusUpdateData("ACCEPTED", quote),
    select: { id: true, status: true, acceptedAt: true },
  });
}
