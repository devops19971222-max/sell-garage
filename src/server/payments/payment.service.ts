import { db } from "@/lib/db";
import { isContractLockedQuoteStatus, isPayableQuoteStatus } from "@/domain/quote-status";
import {
  depositAmountCentsFromSellingPrice,
  depositAmountUsdFromSellingPrice,
  ORDER_DEPOSIT_RATE,
} from "@/lib/order-deposit";
import type { PortalUser } from "@/lib/portal-auth";
import { getPortalQuote } from "@/server/portal/quotes";
import { promoteQuoteToAcceptedAfterDeposit } from "@/server/quotes/promote-quote-accepted";
import { getStripe } from "@/server/stripe/client";
import type { Payment, PaymentMethodKind, PaymentStatus, Quote } from "@prisma/client";
import type Stripe from "stripe";

export { ORDER_DEPOSIT_RATE, depositAmountUsdFromSellingPrice };

export class PaymentError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = "PaymentError";
    this.status = status;
  }
}

const openPaymentStatuses: PaymentStatus[] = ["PENDING", "PROCESSING"];
/** Deposit started or clearing — hide the checkout form and show waiting UI. */
const awaitingClearanceStatuses: PaymentStatus[] = ["PENDING", "PROCESSING"];
const manualBankMethods: PaymentMethodKind[] = ["WIRE", "MANUAL_ACH"];

export function isManualBankMethod(
  method: PaymentMethodKind | string | null | undefined,
): method is "WIRE" | "MANUAL_ACH" {
  return method === "WIRE" || method === "MANUAL_ACH";
}

export function isPaymentAwaitingClearance(
  status: PaymentStatus | string | null | undefined,
): boolean {
  return status === "PENDING" || status === "PROCESSING";
}

function amountCentsFromQuote(quote: Quote) {
  const dollars = quote.sellingPriceUsd != null ? Number(quote.sellingPriceUsd) : NaN;
  if (!Number.isFinite(dollars) || dollars <= 0) {
    throw new PaymentError("This quote does not have a payable amount", 400);
  }
  return depositAmountCentsFromSellingPrice(dollars);
}

function resolveCustomerEmail(quote: Quote, user: PortalUser) {
  return quote.email?.trim() || user.email;
}

function mapStripePaymentMethod(
  paymentMethodType: string | null | undefined,
): PaymentMethodKind | null {
  if (paymentMethodType === "card") return "CARD";
  if (paymentMethodType === "us_bank_account") return "ACH";
  return null;
}

/** Only use an attached PaymentMethod — never infer from payment_method_types. */
function resolveStripePaymentMethod(intent: Stripe.PaymentIntent): PaymentMethodKind | null {
  if (typeof intent.payment_method === "object" && intent.payment_method) {
    return mapStripePaymentMethod(intent.payment_method.type);
  }
  return null;
}

function mapStripeStatus(intent: Stripe.PaymentIntent): PaymentStatus {
  switch (intent.status) {
    case "succeeded":
      return "SUCCEEDED";
    case "processing":
    case "requires_action":
    case "requires_capture":
      return "PROCESSING";
    case "canceled":
      return "CANCELED";
    case "requires_payment_method":
      // Declined / failed attempts should let the customer retry checkout.
      if (intent.last_payment_error) return "FAILED";
      return "PENDING";
    case "requires_confirmation":
      return "PENDING";
    default:
      return "FAILED";
  }
}

export async function getLatestPaymentForQuote(quoteId: string) {
  return db.payment.findFirst({
    where: { quoteId },
    orderBy: { createdAt: "desc" },
  });
}

export async function quoteHasSuccessfulPayment(quoteId: string) {
  const paid = await db.payment.findFirst({
    where: { quoteId, status: "SUCCEEDED" },
    select: { id: true },
  });
  return Boolean(paid);
}

export async function getSuccessfulPaymentForQuote(quoteId: string) {
  return db.payment.findFirst({
    where: { quoteId, status: "SUCCEEDED" },
    orderBy: { paidAt: "desc" },
  });
}

/** Deposit reported or submitted and waiting to clear (Stripe or manual bank). */
export async function quoteHasProcessingPayment(quoteId: string) {
  const payment = await db.payment.findFirst({
    where: {
      quoteId,
      status: { in: awaitingClearanceStatuses },
    },
    select: { id: true },
  });
  return Boolean(payment);
}

/** Manual wire/ACH reported by the customer and waiting on staff confirmation. */
export async function quoteHasPendingManualPayment(quoteId: string) {
  const payment = await db.payment.findFirst({
    where: {
      quoteId,
      status: "PROCESSING",
      method: { in: manualBankMethods },
    },
    select: { id: true },
  });
  return Boolean(payment);
}

export async function createOrReusePaymentIntent(quoteId: string, user: PortalUser) {
  const quote = await getPortalQuote(quoteId, user);
  if (!quote) {
    throw new PaymentError("Quote not found", 404);
  }

  if (!isPayableQuoteStatus(quote.status)) {
    throw new PaymentError(
      quote.status === "ACCEPTED"
        ? "This quote is already paid"
        : "Sign the contract before paying",
      quote.status === "ACCEPTED" ? 409 : 400,
    );
  }

  const alreadyPaid = await quoteHasSuccessfulPayment(quoteId);
  if (alreadyPaid) {
    throw new PaymentError("This quote is already paid", 409);
  }

  const amountCents = amountCentsFromQuote(quote);
  const amountUsd = amountCents / 100;
  const email = resolveCustomerEmail(quote, user);
  const stripe = getStripe();

  const existing = await db.payment.findFirst({
    where: {
      quoteId,
      status: { in: openPaymentStatuses },
      stripePaymentIntentId: { not: null },
    },
    orderBy: { createdAt: "desc" },
  });

  if (existing?.stripePaymentIntentId) {
    try {
      const intent = await stripe.paymentIntents.retrieve(existing.stripePaymentIntentId);
      if (
        intent.status !== "canceled" &&
        intent.status !== "succeeded" &&
        intent.amount === amountCents &&
        intent.client_secret
      ) {
        return {
          payment: existing,
          clientSecret: intent.client_secret,
          amountUsd,
          quoteReference: quote.reference,
        };
      }
    } catch {
      // Create a fresh intent below.
    }
  }

  const intent = await stripe.paymentIntents.create({
    amount: amountCents,
    currency: "usd",
    receipt_email: email,
    description: `NextSpan order ${quote.reference}`,
    payment_method_types: ["card", "us_bank_account"],
    payment_method_options: {
      us_bank_account: {
        verification_method: "automatic",
        financial_connections: {
          permissions: ["payment_method"],
        },
      },
    },
    metadata: {
      quoteId: quote.id,
      quoteReference: quote.reference,
      userId: user.id,
    },
  });

  if (!intent.client_secret) {
    throw new PaymentError("Stripe did not return a client secret", 502);
  }

  // Do not write a Payment row until the customer submits (sync / webhook).
  // Opening the form alone must not create PENDING history.
  return {
    payment: existing ?? null,
    clientSecret: intent.client_secret,
    amountUsd,
    quoteReference: quote.reference,
  };
}

export async function markManualBankPayment(
  quoteId: string,
  user: PortalUser,
  method: "WIRE" | "MANUAL_ACH",
) {
  const quote = await getPortalQuote(quoteId, user);
  if (!quote) {
    throw new PaymentError("Quote not found", 404);
  }

  if (!isPayableQuoteStatus(quote.status)) {
    throw new PaymentError(
      quote.status === "ACCEPTED"
        ? "This quote is already paid"
        : "Sign the contract before paying",
      quote.status === "ACCEPTED" ? 409 : 400,
    );
  }

  const alreadyPaid = await quoteHasSuccessfulPayment(quoteId);
  if (alreadyPaid) {
    throw new PaymentError("This quote is already paid", 409);
  }

  const pendingManual = await quoteHasPendingManualPayment(quoteId);
  if (pendingManual) {
    throw new PaymentError("A bank transfer is already awaiting confirmation", 409);
  }

  const amountCents = amountCentsFromQuote(quote);
  const amountUsd = amountCents / 100;

  return db.payment.create({
    data: {
      quoteId: quote.id,
      amountUsd,
      currency: "usd",
      status: "PROCESSING",
      method,
    },
  });
}

async function getReviewableManualPayment(paymentId: string) {
  const payment = await db.payment.findUnique({
    where: { id: paymentId },
    include: {
      quote: {
        select: { id: true, reference: true, userId: true },
      },
    },
  });

  if (!payment) {
    throw new PaymentError("Payment not found", 404);
  }

  if (payment.status !== "PROCESSING" || !isManualBankMethod(payment.method)) {
    throw new PaymentError("Only pending wire or ACH transfers can be reviewed", 400);
  }

  if (!payment.quote.userId) {
    throw new PaymentError("Only portal quote payments can be reviewed here", 400);
  }

  return payment;
}

/** Staff confirms the bank transfer cleared — unlocks the order. */
export async function approveManualBankPayment(paymentId: string) {
  const payment = await getReviewableManualPayment(paymentId);

  const alreadyPaid = await quoteHasSuccessfulPayment(payment.quoteId);
  if (alreadyPaid) {
    throw new PaymentError("This quote is already paid", 409);
  }

  const [, approved] = await db.$transaction([
    db.payment.updateMany({
      where: {
        quoteId: payment.quoteId,
        id: { not: payment.id },
        status: { in: openPaymentStatuses },
      },
      data: { status: "CANCELED" },
    }),
    db.payment.update({
      where: { id: payment.id },
      data: {
        status: "SUCCEEDED",
        paidAt: new Date(),
      },
    }),
  ]);

  await promoteQuoteToAcceptedAfterDeposit(payment.quoteId);

  return approved;
}

/** Staff rejects the reported transfer — customer can choose another payment method. */
export async function rejectManualBankPayment(paymentId: string) {
  const payment = await getReviewableManualPayment(paymentId);

  return db.payment.update({
    where: { id: payment.id },
    data: { status: "CANCELED" },
  });
}

/** Pull the latest Stripe PaymentIntent status into our DB (client success / return URL). */
export async function syncLatestStripePaymentForQuote(
  quoteId: string,
  user: PortalUser,
  paymentIntentId?: string | null,
) {
  const quote = await getPortalQuote(quoteId, user);
  if (!quote) {
    throw new PaymentError("Quote not found", 404);
  }

  if (!isContractLockedQuoteStatus(quote.status)) {
    throw new PaymentError("Sign the contract before paying", 400);
  }

  const stripe = getStripe();
  const intentId = paymentIntentId?.trim() || null;

  if (intentId) {
    const intent = await stripe.paymentIntents.retrieve(intentId);
    if (intent.metadata?.quoteId !== quoteId) {
      throw new PaymentError("Payment does not belong to this quote", 400);
    }
    const payment = await syncPaymentFromStripeIntent(intent);
    const paid = payment?.status === "SUCCEEDED" || (await quoteHasSuccessfulPayment(quoteId));
    return { paid, payment };
  }

  const existing = await db.payment.findFirst({
    where: {
      quoteId,
      stripePaymentIntentId: { not: null },
    },
    orderBy: { createdAt: "desc" },
  });

  if (!existing?.stripePaymentIntentId) {
    const paid = await quoteHasSuccessfulPayment(quoteId);
    return { paid, payment: existing };
  }

  const intent = await stripe.paymentIntents.retrieve(existing.stripePaymentIntentId);
  const payment = await syncPaymentFromStripeIntent(intent);
  const paid = payment?.status === "SUCCEEDED" || (await quoteHasSuccessfulPayment(quoteId));

  return { paid, payment };
}

export async function syncPaymentFromStripeIntent(intent: Stripe.PaymentIntent) {
  const quoteId = intent.metadata?.quoteId;
  if (!quoteId) return null;

  const status = mapStripeStatus(intent);
  const method = resolveStripePaymentMethod(intent);
  const paidAt = status === "SUCCEEDED" ? new Date() : null;

  const existing = await db.payment.findFirst({
    where: {
      OR: [
        { stripePaymentIntentId: intent.id },
        { quoteId, status: { in: openPaymentStatuses }, stripePaymentIntentId: null },
      ],
    },
    orderBy: { createdAt: "desc" },
  });

  let payment: Payment | null;

  if (existing) {
    payment = await db.payment.update({
      where: { id: existing.id },
      data: {
        stripePaymentIntentId: intent.id,
        status,
        // Clear a false "Card" label when Stripe has no attached method yet.
        method: method ?? (intent.payment_method ? existing.method : null),
        paidAt: paidAt ?? existing.paidAt,
        amountUsd: intent.amount / 100,
      },
    });
  } else if (status === "PENDING" && !method && !intent.last_payment_error) {
    // Unused checkout sessions (form opened, never submitted) stay out of history.
    return null;
  } else {
    payment = await db.payment.create({
      data: {
        quoteId,
        amountUsd: intent.amount / 100,
        currency: intent.currency || "usd",
        status,
        method,
        stripePaymentIntentId: intent.id,
        paidAt,
      },
    });
  }

  if (payment.status === "SUCCEEDED") {
    await promoteQuoteToAcceptedAfterDeposit(quoteId);
  }

  return payment;
}

export async function getPaymentPageQuote(quoteId: string, user: PortalUser) {
  const quote = await getPortalQuote(quoteId, user);
  if (!quote) return null;

  const latestPayment = await getLatestPaymentForQuote(quoteId);
  return { quote, latestPayment };
}

export type PaymentSummary = Pick<
  Payment,
  "id" | "status" | "method" | "amountUsd" | "paidAt" | "createdAt"
>;

export function toPaymentSummary(payment: Payment): PaymentSummary {
  return {
    id: payment.id,
    status: payment.status,
    method: payment.method,
    amountUsd: payment.amountUsd,
    paidAt: payment.paidAt,
    createdAt: payment.createdAt,
  };
}
