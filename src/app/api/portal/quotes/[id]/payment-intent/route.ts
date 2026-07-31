import { getPortalUser } from "@/lib/portal-auth";
import { recordUnexpectedError } from "@/server/errors/unexpected-error-events";
import {
  createOrReusePaymentIntent,
  PaymentError,
} from "@/server/payments/payment.service";
import { getStripePublishableKey } from "@/server/stripe/config";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getPortalUser();
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const publishableKey = getStripePublishableKey();
  if (!publishableKey) {
    return Response.json(
      { error: "Stripe publishable key is not configured" },
      { status: 503 },
    );
  }

  try {
    const { id } = await context.params;
    const result = await createOrReusePaymentIntent(id, user);
    return Response.json({
      clientSecret: result.clientSecret,
      publishableKey,
      amountUsd: result.amountUsd,
      quoteReference: result.quoteReference,
      paymentId: result.payment?.id ?? null,
    });
  } catch (error) {
    if (error instanceof PaymentError) {
      return Response.json({ error: error.message }, { status: error.status });
    }

    const { id } = await context.params;
    await recordUnexpectedError({
      source: "payment-intent",
      error,
      route: `/api/portal/quotes/${id}/payment-intent`,
      userId: user.id,
    });
    const message =
      error instanceof Error ? error.message : "Failed to create payment session";
    return Response.json({ error: message }, { status: 500 });
  }
}
