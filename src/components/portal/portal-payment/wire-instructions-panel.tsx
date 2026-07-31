"use client";

import { formatCurrency } from "@/lib/format-currency";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CheckIcon, CopyIcon } from "./payment-icons";
import type { BankTransferDetails, WireInstructions } from "./types";

function CopyableValue({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="portal-payment-instructions-row">
      <dt>{label}</dt>
      <dd>
        <span className="portal-payment-instructions-value">{value}</span>
        <button
          type="button"
          className="portal-payment-copy-btn"
          onClick={() => void handleCopy()}
          aria-label={`Copy ${label}`}
        >
          {copied ? <CheckIcon /> : <CopyIcon />}
          <span>{copied ? "Copied" : "Copy"}</span>
        </button>
      </dd>
    </div>
  );
}

function BankDetailsSection({
  title,
  details,
  keyPrefix,
}: {
  title: string;
  details: BankTransferDetails;
  keyPrefix: string;
}) {
  const rows = [
    { label: "Bank", value: details.bankName, key: "bank" },
    { label: "Account name", value: details.accountName, key: "account-name" },
    { label: "Routing number", value: details.routingNumber, key: "routing" },
    { label: "Account number", value: details.accountNumber, key: "account" },
  ];

  return (
    <section className="portal-payment-instructions-section" aria-label={title}>
      <h3 className="portal-payment-instructions-section-title">{title}</h3>
      <dl className="portal-payment-instructions-list">
        {rows.map((row) => (
          <CopyableValue
            key={`${keyPrefix}-${row.key}`}
            label={row.label}
            value={row.value}
          />
        ))}
      </dl>
    </section>
  );
}

type WireInstructionsPanelProps = {
  quoteId: string;
  quoteReference: string;
  amountUsd: number;
  wireInstructions: WireInstructions;
  paymentProcessing: boolean;
};

export function WireInstructionsPanel({
  quoteId,
  quoteReference,
  amountUsd,
  wireInstructions,
  paymentProcessing,
}: WireInstructionsPanelProps) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(paymentProcessing);

  async function confirmSent(method: "WIRE" | "MANUAL_ACH") {
    if (submitting || confirmed) return;
    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch(`/api/portal/quotes/${quoteId}/payment-manual`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ method }),
      });
      const payload = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        throw new Error(payload?.error ?? "Failed to record payment");
      }
      setConfirmed(true);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to record payment");
    } finally {
      setSubmitting(false);
    }
  }

  const sharedRows = [
    { label: "Amount", value: formatCurrency(amountUsd), key: "amount" },
    { label: "Memo / reference", value: quoteReference, key: "memo" },
    ...(wireInstructions.swiftCode
      ? [{ label: "SWIFT", value: wireInstructions.swiftCode, key: "swift" }]
      : []),
  ];

  return (
    <div className="portal-payment-instructions">
      <p className="portal-payment-instructions-lead">
        Use these details to send a wire or ACH credit from your bank. Include your quote
        reference so we can match the payment.
      </p>
      <p className="portal-payment-instructions-hint">{wireInstructions.memoHint}</p>

      <BankDetailsSection
        title="For Standard ACH"
        details={wireInstructions.ach}
        keyPrefix="ach"
      />
      <BankDetailsSection
        title="For Wire Transfers"
        details={wireInstructions.wire}
        keyPrefix="wire"
      />

      <dl className="portal-payment-instructions-list">
        {sharedRows.map((row) => (
          <CopyableValue key={row.key} label={row.label} value={row.value} />
        ))}
      </dl>

      {error ? (
        <p className="portal-payment-error" role="alert">
          {error}
        </p>
      ) : null}
      {confirmed ? (
        <p className="portal-payment-success portal-payment-success-banner">
          <CheckIcon />
          Thanks — we’re checking your payment. You can keep browsing while we confirm.
        </p>
      ) : (
        <div className="portal-payment-instructions-actions">
          <button
            type="button"
            className="portal-btn-primary"
            disabled={submitting}
            onClick={() => void confirmSent("WIRE")}
          >
            {submitting ? "Saving…" : "I’ve sent a wire"}
          </button>
          <button
            type="button"
            className="portal-btn-secondary"
            disabled={submitting}
            onClick={() => void confirmSent("MANUAL_ACH")}
          >
            I’ve initiated an ACH transfer
          </button>
        </div>
      )}
    </div>
  );
}
