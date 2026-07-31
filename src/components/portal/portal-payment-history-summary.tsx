import type { PortalPaymentHistoryRow } from "@/components/portal/portal-payment-history-table";
import { formatCurrency } from "@/lib/format-currency";
import {
  buildPortalPaymentSummary,
  formatPortalPaymentTrend,
  type PortalPaymentSummary,
} from "@/lib/portal-payment-summary";
import type { CSSProperties, ReactNode } from "react";

type PortalPaymentHistorySummaryProps = {
  rows: PortalPaymentHistoryRow[];
};

type SummaryTone = "purple" | "green" | "red" | "amber";

function TrendArrow({ up }: { up: boolean }) {
  return (
    <svg className="login-summary-trend-icon" viewBox="0 0 12 12" fill="none" aria-hidden>
      {up ? (
        <path
          d="M6 2.5v7M6 2.5 3.5 5.5M6 2.5l2.5 3"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : (
        <path
          d="M6 9.5v-7M6 9.5 3.5 6.5M6 9.5l2.5-3"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}

function IconPayments() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden>
      <rect x="2.5" y="4.5" width="15" height="11" rx="1.6" stroke="currentColor" strokeWidth="1.6" />
      <path d="M2.5 8h15" stroke="currentColor" strokeWidth="1.6" />
      <path d="M6 12.5h3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function IconSuccess() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden>
      <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="m6.4 10.2 2.4 2.4 4.8-5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconReview() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden>
      <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.6" />
      <path d="M10 6.5v4.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="10" cy="13.4" r="0.9" fill="currentColor" />
    </svg>
  );
}

function IconVolume() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden>
      <path
        d="M4 14.5 8 9.5l3 3 5-7"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M13 5.5h3.5V9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function SummaryCard({
  tone,
  label,
  value,
  detail,
  trend,
  icon,
  index,
}: {
  tone: SummaryTone;
  label: string;
  value: string;
  detail: string;
  trend?: { text: string; direction: "up" | "down" | "flat" } | null;
  icon: ReactNode;
  index: number;
}) {
  return (
    <article
      className={`login-summary-card tone-${tone}`}
      style={{ "--login-summary-delay": `${index * 80}ms` } as CSSProperties}
    >
      <div className="login-summary-card-icon" aria-hidden>
        {icon}
      </div>

      <div className="login-summary-card-main">
        <p className="login-summary-card-label">{label}</p>
        <div className="login-summary-card-value-row">
          <p className="login-summary-card-value">{value}</p>
          {trend ? (
            <span className="login-summary-card-trend">
              {trend.direction !== "flat" ? <TrendArrow up={trend.direction === "up"} /> : null}
              {trend.text}
            </span>
          ) : null}
        </div>
        <p className="login-summary-card-detail">{detail}</p>
      </div>
    </article>
  );
}

function trendDisplay(summaryTrend: PortalPaymentSummary["totalTrend"]) {
  if (summaryTrend.percent == null) return null;
  return {
    text: formatPortalPaymentTrend(summaryTrend),
    direction: summaryTrend.direction,
  };
}

export function PortalPaymentHistorySummary({ rows }: PortalPaymentHistorySummaryProps) {
  const summary = buildPortalPaymentSummary(rows);

  return (
    <section className="login-summary-grid" aria-label="Payment history summary">
      <SummaryCard
        tone="purple"
        label="Total Payments"
        value={String(summary.totalPayments)}
        detail="All recorded payments"
        trend={trendDisplay(summary.totalTrend)}
        icon={<IconPayments />}
        index={0}
      />
      <SummaryCard
        tone="green"
        label="Succeeded"
        value={String(summary.succeededPayments)}
        detail={`${summary.successRate.toFixed(1)}% success rate`}
        trend={trendDisplay(summary.successTrend)}
        icon={<IconSuccess />}
        index={1}
      />
      <SummaryCard
        tone="red"
        label="Awaiting Review"
        value={String(summary.awaitingReview)}
        detail="Wire & ACH to approve"
        trend={trendDisplay(summary.awaitingTrend)}
        icon={<IconReview />}
        index={2}
      />
      <SummaryCard
        tone="amber"
        label="Paid Volume"
        value={formatCurrency(summary.paidVolumeUsd)}
        detail="Succeeded payment total"
        trend={trendDisplay(summary.volumeTrend)}
        icon={<IconVolume />}
        index={3}
      />
    </section>
  );
}
