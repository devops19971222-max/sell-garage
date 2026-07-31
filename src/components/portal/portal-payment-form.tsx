"use client";

import { usePortalTheme } from "@/components/portal/portal-theme-provider";
import { Elements } from "@stripe/react-stripe-js";
import { useCallback, useEffect, useMemo, useState } from "react";
import { getStripePromise } from "./portal-payment/get-stripe";
import { PaymentFormSkeleton } from "./portal-payment/payment-form-skeleton";
import { BankIcon, CardIcon } from "./portal-payment/payment-icons";
import { PaymentStatusPanel } from "./portal-payment/payment-status-panel";
import { getStripePaymentAppearance } from "./portal-payment/stripe-appearance";
import { StripeCheckoutForm } from "./portal-payment/stripe-checkout-form";
import type { PaymentTab, PortalPaymentFormProps } from "./portal-payment/types";
import { WireInstructionsPanel } from "./portal-payment/wire-instructions-panel";

export type { PortalPaymentFormProps } from "./portal-payment/types";

export function PortalPaymentForm({
  quoteId,
  quoteReference,
  amountUsd,
  sellingPriceUsd,
  wireInstructions,
  alreadyPaid,
  paymentProcessing,
  paymentSummary,
}: PortalPaymentFormProps) {
  const { theme } = usePortalTheme();
  const [tab, setTab] = useState<PaymentTab>(paymentProcessing ? "instructions" : "stripe");
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [publishableKey, setPublishableKey] = useState<string | null>(null);
  const [loading, setLoading] = useState(!alreadyPaid && !paymentProcessing);
  const [error, setError] = useState<string | null>(null);

  const loadIntent = useCallback(async () => {
    if (alreadyPaid || paymentProcessing) return;
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/portal/quotes/${quoteId}/payment-intent`, {
        method: "POST",
      });
      const payload = (await response.json().catch(() => null)) as {
        error?: string;
        clientSecret?: string;
        publishableKey?: string;
      } | null;

      if (!response.ok) {
        throw new Error(payload?.error ?? "Failed to start payment");
      }
      if (!payload?.clientSecret || !payload.publishableKey) {
        throw new Error("Payment session was incomplete");
      }

      setClientSecret(payload.clientSecret);
      setPublishableKey(payload.publishableKey);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to start payment");
    } finally {
      setLoading(false);
    }
  }, [alreadyPaid, paymentProcessing, quoteId]);

  useEffect(() => {
    if (tab === "stripe" && !clientSecret && !alreadyPaid && !paymentProcessing) {
      void loadIntent();
    }
  }, [alreadyPaid, clientSecret, loadIntent, paymentProcessing, tab]);

  const stripeOptions = useMemo(() => {
    if (!clientSecret) return null;
    return {
      clientSecret,
      appearance: getStripePaymentAppearance(theme),
    };
  }, [clientSecret, theme]);

  if (alreadyPaid || paymentProcessing) {
    return (
      <PaymentStatusPanel
        quoteReference={quoteReference}
        amountUsd={amountUsd}
        sellingPriceUsd={sellingPriceUsd}
        paymentSummary={paymentSummary}
        paymentProcessing={paymentProcessing}
      />
    );
  }

  return (
    <div className="portal-payment-panel">
      <div className="portal-payment-panel-header">
        <h2 className="portal-payment-panel-title">Choose how to pay</h2>
        <p className="portal-payment-panel-lead">
          Card and ACH debit settle online. Wire transfers use the bank details below.
        </p>
      </div>

      <div className="portal-payment-tabs" role="tablist" aria-label="Payment method">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "stripe"}
          className={
            tab === "stripe"
              ? "portal-payment-tab portal-payment-tab-active"
              : "portal-payment-tab"
          }
          onClick={() => setTab("stripe")}
        >
          <CardIcon />
          <span>Card / ACH debit</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "instructions"}
          className={
            tab === "instructions"
              ? "portal-payment-tab portal-payment-tab-active"
              : "portal-payment-tab"
          }
          onClick={() => setTab("instructions")}
        >
          <BankIcon />
          <span>Wire &amp; ACH instructions</span>
        </button>
      </div>

      {tab === "stripe" ? (
        <div className="portal-payment-tab-panel" role="tabpanel">
          {loading ? <PaymentFormSkeleton /> : null}
          {loading ? (
            <p className="portal-payment-muted">Loading secure payment form…</p>
          ) : null}
          {error ? (
            <div className="grid gap-3">
              <p className="portal-payment-error" role="alert">
                {error}
              </p>
              <button type="button" className="portal-btn-secondary" onClick={() => void loadIntent()}>
                Try again
              </button>
            </div>
          ) : null}
          {clientSecret && publishableKey && stripeOptions ? (
            <Elements
              key={theme}
              stripe={getStripePromise(publishableKey)}
              options={stripeOptions}
            >
              <StripeCheckoutForm quoteId={quoteId} amountUsd={amountUsd} />
            </Elements>
          ) : null}
        </div>
      ) : (
        <div className="portal-payment-tab-panel" role="tabpanel">
          <WireInstructionsPanel
            quoteId={quoteId}
            quoteReference={quoteReference}
            amountUsd={amountUsd}
            wireInstructions={wireInstructions}
            paymentProcessing={paymentProcessing}
          />
        </div>
      )}
    </div>
  );
}
