import {
  buildPortalInquirySummary,
  formatPortalInquiryTrend,
  type PortalInquirySummary,
  type PortalInquirySummaryInput,
} from "@/lib/portal-inquiry-summary";
import type { CSSProperties, ReactNode } from "react";

type PortalInquiriesSummaryProps = {
  rows: PortalInquirySummaryInput[];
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

function IconInbox() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden>
      <path
        d="M3.5 6.5h13v8.5a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 3.5 15V6.5Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M3.5 6.5 10 11l6.5-4.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconNew() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden>
      <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.6" />
      <path d="M10 6.5v4.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="10" cy="13.4" r="0.9" fill="currentColor" />
    </svg>
  );
}

function IconRead() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden>
      <path
        d="M3 10s2.8-4.5 7-4.5S17 10 17 10s-2.8 4.5-7 4.5S3 10 3 10Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="10" cy="10" r="2.2" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

function IconResponded() {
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

function trendDisplay(summaryTrend: PortalInquirySummary["totalTrend"]) {
  if (summaryTrend.percent == null) return null;
  return {
    text: formatPortalInquiryTrend(summaryTrend),
    direction: summaryTrend.direction,
  };
}

export function PortalInquiriesSummary({ rows }: PortalInquiriesSummaryProps) {
  const summary = buildPortalInquirySummary(rows);

  return (
    <section className="login-summary-grid" aria-label="Inquiry management summary">
      <SummaryCard
        tone="purple"
        label="Total Inquiries"
        value={String(summary.totalInquiries)}
        detail="Contact threads"
        trend={trendDisplay(summary.totalTrend)}
        icon={<IconInbox />}
        index={0}
      />
      <SummaryCard
        tone="red"
        label="New"
        value={String(summary.newInquiries)}
        detail="Awaiting review"
        trend={trendDisplay(summary.newTrend)}
        icon={<IconNew />}
        index={1}
      />
      <SummaryCard
        tone="amber"
        label="Read"
        value={String(summary.readInquiries)}
        detail="Seen, not replied"
        trend={trendDisplay(summary.readTrend)}
        icon={<IconRead />}
        index={2}
      />
      <SummaryCard
        tone="green"
        label="Responded"
        value={String(summary.respondedInquiries)}
        detail={`${summary.responseRate.toFixed(1)}% response rate`}
        trend={trendDisplay(summary.respondedTrend)}
        icon={<IconResponded />}
        index={3}
      />
    </section>
  );
}
