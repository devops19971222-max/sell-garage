import {
  buildPortalQuoteManagementSummary,
  formatPortalQuoteManagementTrend,
  type PortalQuoteManagementSummary,
} from "@/lib/portal-quote-management-summary";
import type { CSSProperties, ReactNode } from "react";

type PortalQuoteManagementSummaryProps = {
  quotes: Array<{ status: string; createdAt: string }>;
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

function IconQuotes() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden>
      <path
        d="M4.5 5.5h11v9.5H7.2L4.5 17.5V5.5Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M7.5 8.5h5M7.5 11.5h3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function IconProposal() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden>
      <rect x="4" y="3.5" width="12" height="13" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M7 7h6M7 10h6M7 13h3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function IconSigned() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden>
      <path
        d="M4 13.5c1.8-2.2 3.4-3.3 5.2-3.3 1.5 0 2.4.7 3.5 1.8 1.3 1.3 2.6 1.8 3.8 1.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path d="M13.2 6.2 15.5 4l1.2 1.2-2.3 2.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconAccepted() {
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

function trendDisplay(summaryTrend: PortalQuoteManagementSummary["totalTrend"]) {
  if (summaryTrend.percent == null) return null;
  return {
    text: formatPortalQuoteManagementTrend(summaryTrend),
    direction: summaryTrend.direction,
  };
}

export function PortalQuoteManagementSummary({ quotes }: PortalQuoteManagementSummaryProps) {
  const summary = buildPortalQuoteManagementSummary(quotes);

  return (
    <section className="login-summary-grid" aria-label="Quote management summary">
      <SummaryCard
        tone="purple"
        label="Total Quotes"
        value={String(summary.totalQuotes)}
        detail="Portal submissions"
        trend={trendDisplay(summary.totalTrend)}
        icon={<IconQuotes />}
        index={0}
      />
      <SummaryCard
        tone="amber"
        label="Proposals"
        value={String(summary.proposals)}
        detail={`${summary.proposalRate.toFixed(1)}% of quotes`}
        trend={trendDisplay(summary.proposalTrend)}
        icon={<IconProposal />}
        index={1}
      />
      <SummaryCard
        tone="red"
        label="Signed"
        value={String(summary.signed)}
        detail="Awaiting next steps"
        trend={trendDisplay(summary.signedTrend)}
        icon={<IconSigned />}
        index={2}
      />
      <SummaryCard
        tone="green"
        label="Accepted"
        value={String(summary.accepted)}
        detail="Won quotes"
        trend={trendDisplay(summary.acceptedTrend)}
        icon={<IconAccepted />}
        index={3}
      />
    </section>
  );
}
