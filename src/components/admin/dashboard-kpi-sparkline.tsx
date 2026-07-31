"use client";

import { useEffect, useId, useRef } from "react";
import { buildSparklinePath } from "@/lib/dashboard-sparkline-path";

type SparkColor = "teal" | "orange" | "amber" | "rose";
type SparklineSize = "kpi" | "benefit";

const SPARK_COLORS: Record<SparkColor, { stroke: string; fill: string }> = {
  teal: { stroke: "#2dd4bf", fill: "rgba(45, 212, 191, 0.18)" },
  orange: { stroke: "#e06b2e", fill: "rgba(224, 107, 46, 0.2)" },
  amber: { stroke: "#fbbf24", fill: "rgba(251, 191, 36, 0.18)" },
  rose: { stroke: "#fb7185", fill: "rgba(251, 113, 133, 0.18)" },
};

const SPARKLINE_SIZES: Record<SparklineSize, { width: number; height: number }> = {
  kpi: { width: 180, height: 52 },
  benefit: { width: 420, height: 88 },
};

export function DashboardKpiSparkline({
  values,
  color,
  delayMs = 0,
  size = "kpi",
  className,
}: {
  values: number[];
  color: SparkColor;
  delayMs?: number;
  size?: SparklineSize;
  className?: string;
}) {
  const lineRef = useRef<SVGPathElement>(null);
  const areaRef = useRef<SVGPathElement>(null);
  const gradientId = useId().replace(/:/g, "");
  const { width, height } = SPARKLINE_SIZES[size];
  const palette = SPARK_COLORS[color];
  const { linePath, areaPath } = buildSparklinePath(values, width, height);

  useEffect(() => {
    const line = lineRef.current;
    const area = areaRef.current;
    if (!line || !linePath) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      line.style.strokeDashoffset = "0";
      if (area) area.style.opacity = "1";
      return;
    }

    const length = line.getTotalLength();
    line.style.strokeDasharray = `${length}`;
    line.style.strokeDashoffset = `${length}`;

    if (area) {
      area.style.opacity = "0";
    }

    const timeout = window.setTimeout(() => {
      line.style.transition = "stroke-dashoffset 1.15s cubic-bezier(0.22, 1, 0.36, 1)";
      line.style.strokeDashoffset = "0";

      if (area) {
        area.style.transition = "opacity 0.85s ease 0.35s";
        area.style.opacity = "1";
      }
    }, delayMs);

    return () => window.clearTimeout(timeout);
  }, [linePath, delayMs]);

  return (
    <svg
      className={`dashboard-kpi-sparkline dashboard-kpi-sparkline--${size}${className ? ` ${className}` : ""}`}
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      preserveAspectRatio="none"
      aria-hidden
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={palette.fill} stopOpacity="0.55" />
          <stop offset="100%" stopColor={palette.fill} stopOpacity="0" />
        </linearGradient>
      </defs>
      {areaPath ? (
        <path ref={areaRef} d={areaPath} fill={`url(#${gradientId})`} className="dashboard-kpi-sparkline-area" />
      ) : null}
      {linePath ? (
        <path
          ref={lineRef}
          d={linePath}
          fill="none"
          stroke={palette.stroke}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="dashboard-kpi-sparkline-line"
        />
      ) : null}
    </svg>
  );
}
