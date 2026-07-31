import type { PortalUserRow } from "@/components/portal/portal-users-table";
import {
  buildPortalUserSummary,
  formatPortalUserTrend,
  type PortalUserSummary,
} from "@/lib/portal-user-summary";
import type { CSSProperties, ReactNode } from "react";

type PortalUsersSummaryProps = {
  users: PortalUserRow[];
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

function IconUsers() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden>
      <circle cx="7.5" cy="7" r="2.75" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M2.5 16.5c0-2.7 2.2-4.5 5-4.5s5 1.8 5 4.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="14" cy="7.25" r="2.1" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M16.6 16.5c0-2-1.4-3.5-3.1-4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconVerified() {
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

function IconMail() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden>
      <rect x="2.5" y="4.5" width="15" height="11" rx="1.6" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="m3.6 6.5 6.4 4.4 6.4-4.4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconBlocked() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden>
      <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.6" />
      <path d="M6.2 6.2 13.8 13.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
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

function trendDisplay(summaryTrend: PortalUserSummary["totalTrend"]) {
  if (summaryTrend.percent == null) return null;
  return {
    text: formatPortalUserTrend(summaryTrend),
    direction: summaryTrend.direction,
  };
}

export function PortalUsersSummary({ users }: PortalUsersSummaryProps) {
  const summary = buildPortalUserSummary(users);

  return (
    <section className="login-summary-grid" aria-label="User management summary">
      <SummaryCard
        tone="purple"
        label="Total Users"
        value={String(summary.totalUsers)}
        detail="Portal accounts"
        trend={trendDisplay(summary.totalTrend)}
        icon={<IconUsers />}
        index={0}
      />
      <SummaryCard
        tone="green"
        label="Verified"
        value={String(summary.verifiedUsers)}
        detail={`${summary.verifiedRate.toFixed(1)}% verified`}
        trend={trendDisplay(summary.verifiedTrend)}
        icon={<IconVerified />}
        index={1}
      />
      <SummaryCard
        tone="amber"
        label="Unverified"
        value={String(summary.unverifiedUsers)}
        detail="Need verification"
        trend={trendDisplay(summary.unverifiedTrend)}
        icon={<IconMail />}
        index={2}
      />
      <SummaryCard
        tone="red"
        label="Blocked"
        value={String(summary.blockedUsers)}
        detail="Cannot sign in"
        trend={trendDisplay(summary.blockedTrend)}
        icon={<IconBlocked />}
        index={3}
      />
    </section>
  );
}
