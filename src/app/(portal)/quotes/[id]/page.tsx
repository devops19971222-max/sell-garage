import { PortalQuoteSummary } from "@/components/portal/portal-quote-summary";
import { isContractLockedQuoteStatus, isPayableQuoteStatus } from "@/domain/quote-status";
import { requirePortalAuth } from "@/lib/portal-auth";
import {
  quoteHasProcessingPayment,
  quoteHasSuccessfulPayment,
} from "@/server/payments/payment.service";
import { getPortalQuote } from "@/server/portal/quotes";
import { notFound } from "next/navigation";

export default async function QuoteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requirePortalAuth("/quotes");
  const { id } = await params;

  const quote = await getPortalQuote(id, user);
  if (!quote) {
    notFound();
  }

  const locked = isContractLockedQuoteStatus(quote.status);
  const paid = locked ? await quoteHasSuccessfulPayment(id) : false;
  const paymentProcessing =
    isPayableQuoteStatus(quote.status) && !paid
      ? await quoteHasProcessingPayment(id)
      : false;

  return (
    <div className="mx-auto max-w-6xl px-6 py-16 lg:py-20">
      <PortalQuoteSummary
        quote={quote}
        depositState={paid ? "paid" : paymentProcessing ? "checking" : "none"}
      />
    </div>
  );
}
