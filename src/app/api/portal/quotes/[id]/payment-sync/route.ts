import { getPortalUser } from "@/lib/portal-auth";
import { recordUnexpectedError } from "@/server/errors/unexpected-error-events";
import {
  PaymentError,
  syncLatestStripePaymentForQuote,
  toPaymentSummary,
} from "@/server/payments/payment.service";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getPortalUser();
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = (await request.json().catch(() => null)) as {
      paymentIntentId?: string;
    } | null;
    const result = await syncLatestStripePaymentForQuote(
      id,
      user,
      body?.paymentIntentId,
    );
    return Response.json({
      paid: result.paid,
      payment: result.payment ? toPaymentSummary(result.payment) : null,
    });
  } catch (error) {
    if (error instanceof PaymentError) {
      return Response.json({ error: error.message }, { status: error.status });
    }

    const { id } = await context.params;
    await recordUnexpectedError({
      source: "payment-sync",
      error,
      route: `/api/portal/quotes/${id}/payment-sync`,
      userId: user.id,
    });
    const message =
      error instanceof Error ? error.message : "Failed to sync payment";
    return Response.json({ error: message }, { status: 500 });
  }
}
