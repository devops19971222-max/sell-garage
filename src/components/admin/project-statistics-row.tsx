"use client";

import { AdminCard } from "@/components/admin/admin-card";
import { ProjectStatisticsChart } from "@/components/admin/project-statistics-chart";
import { ProjectStatusAreaPanel } from "@/components/admin/project-status-area-panel";
import type { ChartPeriod, ProjectChartData } from "@/lib/project-chart-series";
import { useState } from "react";

export function ProjectStatisticsRow({
  data,
  draftCount,
  signedCount,
  acceptedCount,
}: {
  data: ProjectChartData;
  draftCount: number;
  signedCount: number;
  acceptedCount: number;
}) {
  const [period, setPeriod] = useState<ChartPeriod>("day");

  return (
    <>
      <AdminCard className="backoffice-dashboard-project-line" padding="lg" variant="glass">
        <ProjectStatisticsChart data={data} period={period} onPeriodChange={setPeriod} />
      </AdminCard>

      <AdminCard className="backoffice-dashboard-project-status" padding="lg" variant="glass">
        <div className="project-status-mix-panel">
          <ProjectStatusAreaPanel
            draftCount={draftCount}
            signedCount={signedCount}
            acceptedCount={acceptedCount}
          />
        </div>
      </AdminCard>
    </>
  );
}
