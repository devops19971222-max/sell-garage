import { formatCurrency } from "@/lib/format-currency";
import Link from "next/link";
import { formatPaidAt, formatPaymentMethod } from "./payment-format";
import { CheckIcon } from "./payment-icons";
import type { PaymentSummaryProps } from "./types";

type PaymentStatusPanelProps = {
  quoteReference: string;
  amountUsd: number;
  sellingPriceUsd: number;
  paymentSummary: PaymentSummaryProps | null;
  paymentProcessing: boolean;
};

function QuotesArrowIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="portal-payment-status-action-icon">
      <path
        d="M4.5 10h11M11 5.5 15.5 10 11 14.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PaymentStatusPanel({
  quoteReference,
  amountUsd,
  sellingPriceUsd,
  paymentSummary,
  paymentProcessing,
}: PaymentStatusPanelProps) {
  const paidAmount = paymentSummary?.amountUsd ?? amountUsd;
  const paidAtLabel = formatPaidAt(paymentSummary?.paidAt ?? null);
  const methodLabel = formatPaymentMethod(paymentSummary?.method ?? null);

  return (
    <div className="portal-payment-panel portal-payment-status-panel">
      <div className="portal-payment-status-hero">
        <span className="portal-payment-status-icon" aria-hidden="true">
          <CheckIcon />
        </span>
        <div>
          <p className="portal-payment-status-title">
            {paymentProcessing ? "Payment processing" : "Order confirmed"}
          </p>
          <p className="portal-payment-status-lead">
            {paymentProcessing
              ? "Your deposit is on file and waiting to clear. Feel free to continue using the portal, we'll update this order when it's confirmed."
              : "Your 10% deposit is paid. You're all set, we'll be in touch on next steps for the remaining balance."}
          </p>
        </div>
      </div>
      <dl className="portal-payment-receipt">
        <div className="portal-payment-receipt-row">
          <dt>{paymentProcessing ? "Deposit amount" : "Deposit paid"}</dt>
          <dd>{formatCurrency(paidAmount)}</dd>
        </div>
        {sellingPriceUsd > 0 ? (
          <div className="portal-payment-receipt-row">
            <dt>Order total</dt>
            <dd>{formatCurrency(sellingPriceUsd)}</dd>
          </div>
        ) : null}
        {paymentSummary?.method ? (
          <div className="portal-payment-receipt-row">
            <dt>Method</dt>
            <dd>{methodLabel}</dd>
          </div>
        ) : null}
        {paidAtLabel ? (
          <div className="portal-payment-receipt-row">
            <dt>Paid on</dt>
            <dd>{paidAtLabel}</dd>
          </div>
        ) : null}
        <div className="portal-payment-receipt-row">
          <dt>Quote reference</dt>
          <dd>{quoteReference}</dd>
        </div>
      </dl>
      <div className="portal-payment-status-footer">
        <Link href="/quotes" className="portal-payment-status-action portal-btn-primary">
          {paymentProcessing ? "Continue browsing" : "Back to quotes"}
          <QuotesArrowIcon />
        </Link>
      </div>
    </div>
  );
}
