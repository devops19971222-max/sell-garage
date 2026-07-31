import {
  countByDay,
  countByMonth,
  countInMonth,
  endOfToday,
  formatKpiCurrency,
  formatKpiInteger,
  type DashboardKpiMetric,
  isWithinDay,
  percentChange,
  startOfToday,
  addCalendarDays,
  sumByMonth,
  sumInMonth,
  trendLabelFromPercent,
} from "@/lib/dashboard-series";
import {
  buildAcceptedProductBreakdown,
  type AcceptedProductBreakdownSlice,
} from "@/lib/accepted-product-breakdown";
import { PORTAL_MGMT_PREFIX } from "@/lib/backoffice-sections";
import { buildBenefitChartData, buildProjectChartData, quoteBenefitUsd, type BenefitChartData, type ProjectChartData } from "@/lib/project-chart-series";
import { db } from "@/lib/db";
import type { QuoteStatus } from "@prisma/client";

export type BackofficeDashboardStats = {
  kpis: DashboardKpiMetric[];
  projectChart: ProjectChartData;
  benefitChart: BenefitChartData;
  acceptedProductBreakdown: AcceptedProductBreakdownSlice[];
  acceptedBuildingCount: number;
  masterData: {
    materialCount: number;
    laborCount: number;
    footingCount: number;
    equipmentCount: number;
  };
  quoteConfig: {
    currency: string;
    marginPercent: number;
  };
  portal: {
    userCount: number;
    blockedUserCount: number;
    quotesByStatus: Record<QuoteStatus, number>;
    pipelineUsd: number;
  };
  totalBenefitUsd: number;
  benefitSparkline: number[];
  acceptedTotalAmountUsd: number;
  benefitTrendPercent: number | null;
  benefitTrendLabel: string;
  internalQuoteCount: number;
  recentPortalQuotes: Array<{
    id: string;
    reference: string;
    customerName: string | null;
    projectName: string | null;
    sellingPriceUsd: number | null;
    status: QuoteStatus;
    createdAt: Date;
    user: { name: string; email: string } | null;
  }>;
};

function quoteAcceptedDate(quote: { acceptedAt: Date | null; createdAt: Date }) {
  return quote.acceptedAt ?? quote.createdAt;
}

function emptyStatusCounts(): Record<QuoteStatus, number> {
  return { DRAFT: 0, SENT: 0, SIGNED: 0, ACCEPTED: 0, REJECTED: 0 };
}

function trendLabelFromDayPercent(percent: number | null) {
  if (percent == null) return "No prior day data";
  if (percent > 0) return "Increased vs yesterday";
  if (percent < 0) return "Decreased vs yesterday";
  return "Unchanged vs yesterday";
}

export async function getBackofficeDashboardStats(): Promise<BackofficeDashboardStats> {
  const todayStart = startOfToday();
  const todayEnd = endOfToday();
  const yesterdayStart = addCalendarDays(todayStart, -1);

  const [
    materialCount,
    laborCount,
    footingCount,
    equipmentCount,
    config,
    portalUserCount,
    blockedUserCount,
    todayLoginCount,
    portalQuoteGroups,
    portalQuoteCount,
    internalQuoteCount,
    pipelineAgg,
    recentPortalQuotes,
    usersSeries,
    portalQuotesSeries,
    portalQuotesForChart,
    acceptedQuotesWithBuildings,
  ] = await Promise.all([
    db.materialPrice.count(),
    db.laborRole.count(),
    db.footingPrice.count(),
    db.equipmentProduct.count(),
    db.quoteConfig.findUnique({ where: { id: "default" } }),
    db.user.count(),
    db.user.count({ where: { blocked: true } }),
    // Distinct portal users active today (US Eastern calendar day).
    db.user.count({
      where: {
        lastLoginAt: { gte: todayStart, lt: todayEnd },
      },
    }),
    db.quote.groupBy({
      by: ["status"],
      where: { userId: { not: null } },
      _count: { _all: true },
    }),
    // Portal "projects" are customer quotes until project grouping ships.
    db.quote.count({ where: { userId: { not: null } } }),
    db.quote.count({ where: { userId: null } }),
    db.quote.aggregate({
      where: {
        userId: { not: null },
        status: { in: ["DRAFT", "SENT"] },
      },
      _sum: { sellingPriceUsd: true },
    }),
    db.quote.findMany({
      where: { userId: { not: null } },
      orderBy: { createdAt: "desc" },
      take: 8,
      select: {
        id: true,
        reference: true,
        customerName: true,
        projectName: true,
        sellingPriceUsd: true,
        status: true,
        createdAt: true,
        user: { select: { name: true, email: true } },
      },
    }),
    db.user.findMany({
      select: { createdAt: true, lastLoginAt: true },
    }),
    db.quote.findMany({
      where: { userId: { not: null } },
      select: {
        createdAt: true,
        acceptedAt: true,
        sellingPriceUsd: true,
        subtotalUsd: true,
        status: true,
      },
    }),
    db.quote.findMany({
      where: { userId: { not: null } },
      select: { createdAt: true, acceptedAt: true, status: true },
    }),
    db.quote.findMany({
      where: { userId: { not: null }, status: "ACCEPTED" },
      select: {
        productCode: true,
        structureType: true,
        buildings: {
          select: { productCode: true, structureType: true },
        },
      },
    }),
  ]);

  const currency = config?.currency ?? "USD";
  const marginPercent = config?.marginPercent ?? 0;
  const quotesByStatus = emptyStatusCounts();
  for (const group of portalQuoteGroups) {
    quotesByStatus[group.status] = group._count._all;
  }
  // SENT is legacy and counted as DRAFT in dashboard surfaces.
  quotesByStatus.DRAFT += quotesByStatus.SENT;
  quotesByStatus.SENT = 0;

  const registrationDates = usersSeries.map((user) => user.createdAt);
  const loginDates = usersSeries
    .map((user) => user.lastLoginAt)
    .filter((value): value is Date => value != null);
  const projectDates = portalQuotesSeries.map((quote) => quote.createdAt);

  const acceptedQuotes = portalQuotesSeries.filter((quote) => quote.status === "ACCEPTED");
  const amountItems = acceptedQuotes.map((quote) => ({
    date: quoteAcceptedDate(quote),
    amount: quote.sellingPriceUsd != null ? Number(quote.sellingPriceUsd) : 0,
  }));
  const benefitItems = acceptedQuotes.map((quote) => ({
    date: quoteAcceptedDate(quote),
    amount: quoteBenefitUsd(
      quote.sellingPriceUsd != null ? Number(quote.sellingPriceUsd) : null,
      quote.subtotalUsd != null ? Number(quote.subtotalUsd) : null,
      marginPercent,
    ),
  }));

  // Prefer series sum so KPI matches benefit/amount charts.
  const totalAmountUsd = amountItems.reduce((sum, item) => sum + item.amount, 0);
  const totalBenefitUsd = benefitItems.reduce((sum, item) => sum + item.amount, 0);
  const acceptedProductBreakdown = buildAcceptedProductBreakdown(acceptedQuotesWithBuildings);
  const acceptedBuildingCount = acceptedProductBreakdown.reduce(
    (sum, slice) => sum + slice.count,
    0,
  );

  const yesterdayLoginCount = loginDates.filter((date) =>
    isWithinDay(date, yesterdayStart),
  ).length;

  const registrationTrend = percentChange(
    countInMonth(registrationDates, 0),
    countInMonth(registrationDates, -1),
  );
  const loginTrend = percentChange(todayLoginCount, yesterdayLoginCount);
  const projectTrend = percentChange(
    countInMonth(projectDates, 0),
    countInMonth(projectDates, -1),
  );
  const amountTrend = percentChange(
    sumInMonth(amountItems, 0),
    sumInMonth(amountItems, -1),
  );
  const benefitTrend = percentChange(
    sumInMonth(benefitItems, 0),
    sumInMonth(benefitItems, -1),
  );

  const kpis: DashboardKpiMetric[] = [
    {
      label: "Customers",
      value: formatKpiInteger(portalUserCount),
      href: `${PORTAL_MGMT_PREFIX}/users`,
      sparkline: countByMonth(registrationDates),
      sparkColor: "teal",
      trendPercent: registrationTrend,
      trendLabel: trendLabelFromPercent(registrationTrend),
    },
    {
      label: "Today login",
      value: formatKpiInteger(todayLoginCount),
      href: `${PORTAL_MGMT_PREFIX}/users`,
      sparkline: countByDay(loginDates),
      sparkColor: "rose",
      trendPercent: loginTrend,
      trendLabel: trendLabelFromDayPercent(loginTrend),
    },
    {
      label: "Total projects",
      value: formatKpiInteger(portalQuoteCount),
      href: `${PORTAL_MGMT_PREFIX}/quotes`,
      sparkline: countByMonth(projectDates),
      sparkColor: "amber",
      trendPercent: projectTrend,
      trendLabel: trendLabelFromPercent(projectTrend),
    },
    {
      label: "Accepted sales",
      value: formatKpiCurrency(totalAmountUsd, currency),
      href: `${PORTAL_MGMT_PREFIX}/quotes`,
      sparkline: sumByMonth(amountItems),
      sparkColor: "orange",
      trendPercent: amountTrend,
      trendLabel: trendLabelFromPercent(amountTrend),
    },
  ];

  return {
    kpis,
    projectChart: buildProjectChartData(portalQuotesForChart),
    benefitChart: buildBenefitChartData(
      portalQuotesSeries.map((quote) => ({
        ...quote,
        sellingPriceUsd:
          quote.sellingPriceUsd != null ? Number(quote.sellingPriceUsd) : null,
        subtotalUsd: quote.subtotalUsd != null ? Number(quote.subtotalUsd) : null,
      })),
      marginPercent,
    ),
    acceptedProductBreakdown,
    acceptedBuildingCount,
    masterData: { materialCount, laborCount, footingCount, equipmentCount },
    quoteConfig: {
      currency,
      marginPercent,
    },
    portal: {
      userCount: portalUserCount,
      blockedUserCount,
      quotesByStatus,
      pipelineUsd: Number(pipelineAgg._sum.sellingPriceUsd ?? 0),
    },
    totalBenefitUsd,
    benefitSparkline: sumByMonth(benefitItems),
    acceptedTotalAmountUsd: totalAmountUsd,
    benefitTrendPercent: benefitTrend,
    benefitTrendLabel: trendLabelFromPercent(benefitTrend),
    internalQuoteCount,
    recentPortalQuotes: recentPortalQuotes.map((quote) => ({
      ...quote,
      sellingPriceUsd:
        quote.sellingPriceUsd != null ? Number(quote.sellingPriceUsd) : null,
    })),
  };
}
