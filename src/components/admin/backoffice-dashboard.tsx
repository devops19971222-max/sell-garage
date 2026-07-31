import { AdminCard } from "@/components/admin/admin-card";
import {
  IconAnchor,
  IconDatabase,
  IconPackage,
  IconTruck,
  IconUsers,
} from "@/components/admin/admin-icons";
import { AcceptedProductMixPanel } from "@/components/admin/accepted-product-mix-panel";
import { BenefitStatisticsChart } from "@/components/admin/benefit-statistics-chart";
import { DashboardKpiCard } from "@/components/admin/dashboard-kpi-card";
import { DashboardKpiSparkline } from "@/components/admin/dashboard-kpi-sparkline";
import { ProjectStatisticsRow } from "@/components/admin/project-statistics-row";
import { RecentPortalQuotesTable } from "@/components/admin/recent-portal-quotes-table";
import {
  formatKpiCurrency,
  formatTrendPercent,
} from "@/lib/dashboard-series";
import {
  LOGIC_TEST_PREFIX,
  MATERIAL_DATA_PREFIX,
  PORTAL_MGMT_PREFIX,
} from "@/lib/backoffice-sections";
import { getBackofficeDashboardStats } from "@/server/admin/dashboard-stats";
import Link from "next/link";
import type { ComponentType } from "react";

type WorkspaceCard = {
  label: string;
  description: string;
  href: string;
  icon: ComponentType<{ className?: string }>;
  stat: string;
};

export async function BackofficeDashboard() {
  const stats = await getBackofficeDashboardStats();
  const {
    kpis,
    projectChart,
    benefitChart,
    masterData,
    quoteConfig,
    portal,
    internalQuoteCount,
    recentPortalQuotes,
    acceptedProductBreakdown,
    totalBenefitUsd,
    benefitSparkline,
    benefitTrendPercent,
    benefitTrendLabel,
  } = stats;

  const portalQuoteTotal = Object.values(portal.quotesByStatus).reduce((sum, n) => sum + n, 0);
  const masterTotal =
    masterData.materialCount +
    masterData.laborCount +
    masterData.footingCount +
    masterData.equipmentCount;

  const workspaces: WorkspaceCard[] = [
    {
      label: "Material Data",
      description: "Carport catalog pricing, BOM rules, and finish options.",
      href: MATERIAL_DATA_PREFIX,
      icon: IconPackage,
      stat: `${masterTotal} records`,
    },
    {
      label: "Logic Test",
      description: "Internal quote scenarios before customers see them.",
      href: `${LOGIC_TEST_PREFIX}/quotes`,
      icon: IconDatabase,
      stat: `${internalQuoteCount} test quotes`,
    },
    {
      label: "Portal Management",
      description: "Customers, proposals, deposits, and project follow-up.",
      href: `${PORTAL_MGMT_PREFIX}/quotes`,
      icon: IconUsers,
      stat: `${portalQuoteTotal} customer quotes`,
    },
  ];

  const benefitTrendUp = benefitTrendPercent != null && benefitTrendPercent >= 0;
  const benefitTrendDown = benefitTrendPercent != null && benefitTrendPercent < 0;
  const pipelineLabel =
    portal.pipelineUsd > 0
      ? formatKpiCurrency(portal.pipelineUsd, quoteConfig.currency)
      : "No open pipeline";

  return (
    <div className="backoffice-dashboard">
      <section className="backoffice-dashboard-hero">
        <div className="backoffice-dashboard-hero-copy">
          <p className="backoffice-dashboard-hero-eyebrow">Sales pipeline</p>
          <h2 className="backoffice-dashboard-hero-title">
            Carport quotes from proposal to deposit.
          </h2>
          <p className="backoffice-dashboard-hero-description">
            Watch open proposals, signed orders waiting on deposit, and accepted sales — then keep
            catalog pricing ready for the next build.
          </p>
          <div className="backoffice-dashboard-hero-meta">
            <span className="backoffice-dashboard-pill">
              {quoteConfig.currency} · {(quoteConfig.marginPercent * 100).toFixed(0)}% margin
            </span>
            <span className="backoffice-dashboard-pill">
              {portal.quotesByStatus.DRAFT} proposals · {portal.quotesByStatus.SIGNED} signed ·{" "}
              {portal.quotesByStatus.ACCEPTED} accepted
            </span>
            <span className="backoffice-dashboard-pill is-pipeline">{pipelineLabel} open</span>
          </div>
        </div>

        <AdminCard className="backoffice-dashboard-hero-panel" padding="none" variant="glass">
          <div className="dashboard-kpi-card-inner backoffice-dashboard-benefit-inner">
            <div className="dashboard-kpi-card-top">
              <p className="dashboard-kpi-label">Accepted margin</p>
              <DashboardKpiSparkline
                values={benefitSparkline}
                color="teal"
                size="benefit"
                delayMs={220}
              />
            </div>
            <p className="dashboard-kpi-value">
              {formatKpiCurrency(totalBenefitUsd, quoteConfig.currency)}
            </p>
            <p className="backoffice-dashboard-benefit-copy">
              Gross margin on deposit-paid (accepted) portal quotes — selling minus cost; fallback{" "}
              {(quoteConfig.marginPercent * 100).toFixed(0)}%.
            </p>
            <div className="dashboard-kpi-trend">
              {benefitTrendPercent != null ? (
                <span
                  className={`dashboard-kpi-trend-badge${benefitTrendUp ? " is-up" : ""}${benefitTrendDown ? " is-down" : ""}`}
                >
                  <svg className="dashboard-kpi-trend-icon" viewBox="0 0 12 12" fill="none" aria-hidden>
                    {benefitTrendUp ? (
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
                  {formatTrendPercent(benefitTrendPercent)}
                </span>
              ) : (
                <span className="dashboard-kpi-trend-badge is-neutral">—</span>
              )}
              <span className="dashboard-kpi-trend-copy">{benefitTrendLabel}</span>
            </div>
            <Link
              href={`${PORTAL_MGMT_PREFIX}/quotes`}
              className="backoffice-dashboard-benefit-link"
            >
              View accepted quotes
            </Link>
          </div>
        </AdminCard>
      </section>

      <section className="backoffice-dashboard-kpi-grid">
        {kpis.map((kpi, index) => (
          <DashboardKpiCard key={kpi.label} {...kpi} index={index} />
        ))}
      </section>

      <section className="backoffice-dashboard-benefit-row">
        <AdminCard className="backoffice-dashboard-benefit-line" padding="lg" variant="glass">
          <BenefitStatisticsChart data={benefitChart} currency={quoteConfig.currency} />
        </AdminCard>

        <AdminCard className="backoffice-dashboard-benefit-mix" padding="lg" variant="glass">
          <AcceptedProductMixPanel slices={acceptedProductBreakdown} />
        </AdminCard>
      </section>

      <section className="backoffice-dashboard-project-row">
        <ProjectStatisticsRow
          data={projectChart}
          draftCount={portal.quotesByStatus.DRAFT}
          signedCount={portal.quotesByStatus.SIGNED}
          acceptedCount={portal.quotesByStatus.ACCEPTED}
        />
      </section>

      <div className="backoffice-dashboard-main-grid">
        <AdminCard className="backoffice-dashboard-recent" padding="none">
          <div className="backoffice-dashboard-recent-head">
            <div>
              <h3 className="backoffice-dashboard-section-title">Recent customer quotes</h3>
              <p className="backoffice-dashboard-section-copy">
                Follow up on proposals, signatures, and deposits
              </p>
            </div>
            <Link href={`${PORTAL_MGMT_PREFIX}/quotes`} className="backoffice-dashboard-text-link">
              View all
            </Link>
          </div>

          {recentPortalQuotes.length === 0 ? (
            <div className="admin-empty-state">
              <p className="admin-empty-state-title">No portal quotes yet</p>
              <p className="admin-empty-state-copy">
                Quotes from signed-in customers will appear here for sales follow-up.
              </p>
            </div>
          ) : (
            <RecentPortalQuotesTable
              quotes={recentPortalQuotes.map((quote) => ({
                ...quote,
                createdAt: quote.createdAt.toISOString(),
              }))}
              currency={quoteConfig.currency}
            />
          )}
        </AdminCard>

        <div className="backoffice-dashboard-side">
          <AdminCard padding="md">
            <p className="backoffice-dashboard-panel-label">Workspaces</p>
            <div className="backoffice-dashboard-workspaces">
              {workspaces.map((workspace) => {
                const Icon = workspace.icon;
                return (
                  <Link
                    key={workspace.href}
                    href={workspace.href}
                    className="backoffice-dashboard-workspace-card group"
                  >
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface-raised text-accent-lt transition group-hover:border-accent/30 group-hover:text-accent">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-paper">{workspace.label}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted">
                        {workspace.description}
                      </p>
                      <p className="mt-2 text-[11px] font-medium uppercase tracking-wider text-accent-lt">
                        {workspace.stat}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </AdminCard>

          <AdminCard padding="md">
            <p className="backoffice-dashboard-panel-label">Catalog snapshot</p>
            <div className="backoffice-dashboard-master-grid">
              {[
                { label: "Material", count: masterData.materialCount, icon: IconPackage },
                { label: "Labor", count: masterData.laborCount, icon: IconUsers },
                { label: "Footings", count: masterData.footingCount, icon: IconAnchor },
                { label: "Equipment", count: masterData.equipmentCount, icon: IconTruck },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="backoffice-dashboard-master-item">
                    <Icon className="h-4 w-4 text-accent-lt" />
                    <span className="text-xs text-muted">{item.label}</span>
                    <span className="text-sm font-normal text-paper">{item.count}</span>
                  </div>
                );
              })}
            </div>
            <div className="backoffice-dashboard-maintain">
              <p className="text-xs leading-relaxed text-muted">
                Re-import master tables when supplier prices change.
              </p>
              <code className="backoffice-dashboard-code">npm run db:import-excel</code>
            </div>
          </AdminCard>
        </div>
      </div>
    </div>
  );
}
