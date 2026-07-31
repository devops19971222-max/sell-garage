import { PortalPaymentForm } from "@/components/portal/portal-payment-form";
import { formatCurrency } from "@/lib/format-currency";
import { depositAmountUsdFromSellingPrice } from "@/lib/order-deposit";
import { requirePortalAuth } from "@/lib/portal-auth";
import {
  getLatestPaymentForQuote,
  getSuccessfulPaymentForQuote,
  isPaymentAwaitingClearance,
  quoteHasSuccessfulPayment,
  syncLatestStripePaymentForQuote,
  toPaymentSummary,
} from "@/server/payments/payment.service";
import { getPortalQuote } from "@/server/portal/quotes";
import { getWireInstructions } from "@/server/stripe/config";
import { notFound, redirect } from "next/navigation";

function StepCheckIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M4.5 10.5 8 14l7.5-8"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default async function QuotePaymentPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ status?: string; payment_intent?: string }>;
}) {
  const user = await requirePortalAuth("/quotes");
  const { id } = await params;
  const { status, payment_intent: paymentIntentId } = await searchParams;

  const quote = await getPortalQuote(id, user);
  if (!quote) {
    notFound();
  }

  // Payment is only available after the contract is signed.
  if (quote.status !== "SIGNED" && quote.status !== "ACCEPTED") {
    redirect(`/quotes/${id}`);
  }

  // Sync Stripe on load (and after bank / 3DS return) so in-flight deposits update the UI.
  try {
    await syncLatestStripePaymentForQuote(id, user, paymentIntentId);
  } catch {
    // Fall through; webhook may still update status.
  }

  const alreadyPaid = await quoteHasSuccessfulPayment(id);

  const sellingPriceUsd =
    quote.sellingPriceUsd != null ? Number(quote.sellingPriceUsd) : 0;
  const amountUsd = depositAmountUsdFromSellingPrice(sellingPriceUsd);
  if (!Number.isFinite(amountUsd) || amountUsd <= 0) {
    redirect(`/quotes/${id}`);
  }

  const latestPayment = alreadyPaid
    ? await getSuccessfulPaymentForQuote(id)
    : await getLatestPaymentForQuote(id);
  const paymentProcessing =
    !alreadyPaid && isPaymentAwaitingClearance(latestPayment?.status);
  const paymentSummary =
    (alreadyPaid || paymentProcessing) && latestPayment
      ? toPaymentSummary(latestPayment)
      : null;

  const returnNotice =
    status === "return" && !alreadyPaid
      ? "If your bank asked for extra verification, finish that step. We’ll update your order when payment clears."
      : null;

  const title = alreadyPaid
    ? "Order confirmed"
    : paymentProcessing
      ? "Payment processing"
      : "Secure your order";
  const lead = alreadyPaid
    ? "Your 10% deposit is paid. You’re all set, we'll be in touch on next steps for the remaining balance."
    : paymentProcessing
      ? "Thanks, your deposit is already submitted and waiting to clear. You can keep browsing the portal; we’ll update this order once it’s confirmed."
      : "Your contract is signed. Pay the 10% deposit by card, ACH bank debit, or with the wire / ACH instructions below.";

  const step2Label = alreadyPaid
    ? "Deposit paid"
    : paymentProcessing
      ? "Payment processing"
      : "Pay deposit";

  return (
    <div className="portal-payment-page">
      <div className="portal-payment-page-inner mx-auto max-w-3xl px-6 py-12 lg:py-16">
        <ol className="portal-payment-steps" aria-label="Order progress">
          <li className="portal-payment-step is-complete">
            <span className="portal-payment-step-marker" aria-hidden="true">
              <StepCheckIcon />
            </span>
            <span className="portal-payment-step-label">Contract signed</span>
          </li>
          <li
            className={
              alreadyPaid
                ? "portal-payment-step is-complete"
                : "portal-payment-step is-current"
            }
            aria-current={alreadyPaid ? undefined : "step"}
          >
            <span className="portal-payment-step-marker" aria-hidden="true">
              {alreadyPaid ? <StepCheckIcon /> : <span className="portal-payment-step-num">2</span>}
            </span>
            <span className="portal-payment-step-label">{step2Label}</span>
          </li>
          <li
            className={
              alreadyPaid
                ? "portal-payment-step is-complete is-current"
                : "portal-payment-step"
            }
            aria-current={alreadyPaid ? "step" : undefined}
          >
            <span className="portal-payment-step-marker" aria-hidden="true">
              {alreadyPaid ? (
                <StepCheckIcon />
              ) : (
                <span className="portal-payment-step-num">3</span>
              )}
            </span>
            <span className="portal-payment-step-label">Order confirmed</span>
          </li>
        </ol>

        <header className="portal-payment-hero">
          <div className="portal-payment-hero-copy">
            <p className="portal-payment-kicker">{quote.reference}</p>
            <h1 className="portal-section-title text-left">{title}</h1>
            <p className="portal-section-lead text-left">{lead}</p>
            {returnNotice && !paymentProcessing ? (
              <p className="portal-payment-notice" role="status">
                {returnNotice}
              </p>
            ) : null}
          </div>

          {!alreadyPaid && !paymentProcessing ? (
            <aside className="portal-payment-amount-card" aria-label="Deposit due">
              <p className="portal-payment-amount-label">Deposit due</p>
              <p className="portal-payment-amount-value">{formatCurrency(amountUsd)}</p>
              {sellingPriceUsd > 0 ? (
                <p className="portal-payment-amount-note">
                  10% of {formatCurrency(sellingPriceUsd)} total
                </p>
              ) : null}
              <div className="portal-payment-amount-bar" aria-hidden="true">
                <span className="portal-payment-amount-bar-fill" />
              </div>
            </aside>
          ) : null}
        </header>

        <PortalPaymentForm
          quoteId={quote.id}
          quoteReference={quote.reference}
          amountUsd={amountUsd}
          sellingPriceUsd={sellingPriceUsd}
          wireInstructions={getWireInstructions()}
          alreadyPaid={alreadyPaid}
          paymentProcessing={paymentProcessing}
          paymentSummary={
            paymentSummary
              ? {
                  status: paymentSummary.status,
                  method: paymentSummary.method,
                  amountUsd: Number(paymentSummary.amountUsd),
                  paidAt: paymentSummary.paidAt?.toISOString() ?? null,
                }
              : null
          }
        />
      </div>
    </div>
  );
}
