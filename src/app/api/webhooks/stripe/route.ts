import { recordUnexpectedError } from "@/server/errors/unexpected-error-events";
import { syncPaymentFromStripeIntent } from "@/server/payments/payment.service";
import { getStripe } from "@/server/stripe/client";
import { getStripeWebhookSecret } from "@/server/stripe/config";
import type Stripe from "stripe";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const webhookSecret = getStripeWebhookSecret();
  if (!webhookSecret) {
    console.error("[stripe-webhook] STRIPE_WEBHOOK_SECRET is not configured");
    return Response.json({ error: "Webhook not configured" }, { status: 503 });
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return Response.json({ error: "Missing stripe-signature" }, { status: 400 });
  }

  const payload = await request.text();
  const stripe = getStripe();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(payload, signature, webhookSecret);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid signature";
    console.error("[stripe-webhook] signature error:", message);
    return Response.json({ error: message }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "payment_intent.succeeded":
      case "payment_intent.processing":
      case "payment_intent.payment_failed":
      case "payment_intent.canceled": {
        const intent = event.data.object as Stripe.PaymentIntent;
        await syncPaymentFromStripeIntent(intent);
        break;
      }
      default:
        break;
    }
  } catch (error) {
    await recordUnexpectedError({
      source: "stripe-webhook",
      error,
      route: "/api/webhooks/stripe",
      meta: { eventType: event.type },
    });
    const message = error instanceof Error ? error.message : "Webhook handler failed";
    return Response.json({ error: message }, { status: 500 });
  }

  return Response.json({ received: true });
}
