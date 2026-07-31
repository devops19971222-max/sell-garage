"use client";

import { formatCurrency } from "@/lib/format-currency";
import { PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { LockIcon } from "./payment-icons";

type StripeCheckoutFormProps = {
  quoteId: string;
  amountUsd: number;
};

export function StripeCheckoutForm({ quoteId, amountUsd }: StripeCheckoutFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!stripe || !elements || submitting) return;

    setSubmitting(true);
    setError(null);
    setMessage(null);

    const returnUrl = `${window.location.origin}/quotes/${quoteId}/payment?status=return`;

    const { error: confirmError, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: returnUrl },
      redirect: "if_required",
    });

    if (confirmError) {
      setError(confirmError.message ?? "Payment failed");
      setSubmitting(false);
      return;
    }

    if (paymentIntent?.status === "succeeded") {
      setMessage("Payment received. Thank you!");
      try {
        await fetch(`/api/portal/quotes/${quoteId}/payment-sync`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ paymentIntentId: paymentIntent.id }),
        });
      } catch {
        // Webhook may still confirm; show confirmed state on refresh.
      }
      router.replace(`/quotes/${quoteId}/payment`);
      router.refresh();
      return;
    }

    if (paymentIntent?.status === "processing") {
      setMessage("Payment is processing. We’ll confirm once your bank clears it.");
      try {
        await fetch(`/api/portal/quotes/${quoteId}/payment-sync`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ paymentIntentId: paymentIntent.id }),
        });
      } catch {
        // Webhook may still update status.
      }
      router.refresh();
      return;
    }

    setMessage("Payment submitted. Continue any bank verification if prompted.");
    try {
      await fetch(`/api/portal/quotes/${quoteId}/payment-sync`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paymentIntentId: paymentIntent?.id,
        }),
      });
    } catch {
      // Webhook may still update status.
    }
    router.refresh();
    setSubmitting(false);
  }

  return (
    <form className="portal-payment-form" onSubmit={(event) => void handleSubmit(event)}>
      <PaymentElement
        options={{
          layout: "tabs",
          paymentMethodOrder: ["card", "us_bank_account"],
        }}
      />
      {error ? (
        <p className="portal-payment-error" role="alert">
          {error}
        </p>
      ) : null}
      {message ? <p className="portal-payment-success">{message}</p> : null}
      <button
        type="submit"
        className="portal-btn-primary portal-payment-submit"
        disabled={!stripe || !elements || submitting}
      >
        {submitting ? "Processing…" : `Pay deposit ${formatCurrency(amountUsd)}`}
      </button>
      <p className="portal-payment-secure">
        <LockIcon />
        Encrypted checkout powered by Stripe
      </p>
    </form>
  );
}
