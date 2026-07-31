import { formatKpiCurrency } from "@/lib/dashboard-series";
import type { ChartPeriod } from "@/lib/project-chart-series";

export const PERIODS: Array<{ id: ChartPeriod; label: string }> = [
  { id: "day", label: "Day" },
  { id: "week", label: "Week" },
  { id: "month", label: "Month" },
];

export const SERIES = {
  benefit: { stroke: "#2dd4bf", label: "Benefit" },
  amount: { stroke: "#e06b2e", label: "Project amount" },
} as const;

export const CHART_WIDTH = 720;
export const CHART_HEIGHT = 320;
export const MARGIN = { top: 24, right: 28, bottom: 44, left: 72 };
export const PLOT_WIDTH = CHART_WIDTH - MARGIN.left - MARGIN.right;
export const PLOT_HEIGHT = CHART_HEIGHT - MARGIN.top - MARGIN.bottom;

export type HoverState = {
  index: number;
  label: string;
  benefit: number;
  amount: number;
  x: number;
  crosshairX: number;
  y: number;
  flip: boolean;
  benefitScreen: { x: number; y: number };
  amountScreen: { x: number; y: number };
  crosshairTop: number;
  crosshairBottom: number;
};

export function indexFromPlotX(plotX: number, count: number) {
  if (count <= 1) return 0;
  const ratio = Math.max(0, Math.min(1, plotX / PLOT_WIDTH));
  return Math.round(ratio * (count - 1));
}

export function formatChartCurrency(value: number, currency: string) {
  return formatKpiCurrency(value, currency);
}

export function mapSeriesToPlotPoints(
  points: Array<{ x: number; y: number }>,
) {
  return points.map((point) => ({
    x: point.x + MARGIN.left,
    y: point.y + MARGIN.top,
  }));
}
