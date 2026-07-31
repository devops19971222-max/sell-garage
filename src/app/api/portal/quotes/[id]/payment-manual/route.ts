import { getPortalUser } from "@/lib/portal-auth";
import { recordUnexpectedError } from "@/server/errors/unexpected-error-events";
import { manualPaymentBodySchema } from "@/server/payments/payment.schemas";
import {
  markManualBankPayment,
  PaymentError,
  toPaymentSummary,
} from "@/server/payments/payment.service";
import { z } from "zod";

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
    const body = manualPaymentBodySchema.parse(await request.json());
    const payment = await markManualBankPayment(id, user, body.method);
    return Response.json({ ok: true, payment: toPaymentSummary(payment) });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return Response.json({ error: "Invalid payment method" }, { status: 400 });
    }
    if (error instanceof PaymentError) {
      return Response.json({ error: error.message }, { status: error.status });
    }

    const { id } = await context.params;
    await recordUnexpectedError({
      source: "payment-manual",
      error,
      route: `/api/portal/quotes/${id}/payment-manual`,
      userId: user.id,
    });
    const message =
      error instanceof Error ? error.message : "Failed to record bank payment";
    return Response.json({ error: message }, { status: 500 });
  }
}
