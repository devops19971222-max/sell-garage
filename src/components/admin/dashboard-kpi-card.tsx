import { DashboardKpiSparkline } from "@/components/admin/dashboard-kpi-sparkline";
import Link from "next/link";
import type { CSSProperties } from "react";

export type SparkColor = "teal" | "orange" | "amber" | "rose";

function TrendArrow({ up }: { up: boolean }) {
  return (
    <svg className="dashboard-kpi-trend-icon" viewBox="0 0 12 12" fill="none" aria-hidden>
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

export function DashboardKpiCard({
  label,
  value,
  href,
  sparkline,
  sparkColor,
  trendPercent,
  trendLabel,
  index = 0,
}: {
  label: string;
  value: string;
  href: string;
  sparkline: number[];
  sparkColor: SparkColor;
  trendPercent: number | null;
  trendLabel: string;
  index?: number;
}) {
  const trendUp = trendPercent != null && trendPercent >= 0;
  const trendDown = trendPercent != null && trendPercent < 0;
  const trendText =
    trendPercent == null
      ? "—"
      : `${trendPercent > 0 ? "+" : ""}${trendPercent.toFixed(2)}%`;

  const enterDelay = index * 90;
  const sparkDelay = enterDelay + 180;

  return (
    <Link
      href={href}
      className="dashboard-kpi-card group block h-full"
      style={{ "--kpi-enter-delay": `${enterDelay}ms` } as CSSProperties}
    >
      <div className="dashboard-kpi-card-inner">
        <div className="dashboard-kpi-card-top">
          <p className="dashboard-kpi-label">{label}</p>
          <DashboardKpiSparkline values={sparkline} color={sparkColor} delayMs={sparkDelay} />
        </div>

        <p className="dashboard-kpi-value">{value}</p>

        <div className="dashboard-kpi-trend">
          {trendPercent != null ? (
            <span
              className={`dashboard-kpi-trend-badge${trendUp ? " is-up" : ""}${trendDown ? " is-down" : ""}`}
            >
              <TrendArrow up={trendUp} />
              {trendText}
            </span>
          ) : (
            <span className="dashboard-kpi-trend-badge is-neutral">{trendText}</span>
          )}
          <span className="dashboard-kpi-trend-copy">{trendLabel}</span>
        </div>
      </div>
    </Link>
  );
}
