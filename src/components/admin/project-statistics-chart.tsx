"use client";

import {
  buildSmoothLinePath,
  chartYAxisMax,
  chartYAxisTicks,
  seriesToPoints,
  type ChartPeriod,
  type ProjectChartData,
} from "@/lib/project-chart-series";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const PERIODS: Array<{ id: ChartPeriod; label: string }> = [
  { id: "day", label: "Day" },
  { id: "week", label: "Week" },
  { id: "month", label: "Month" },
];

const SERIES = {
  created: { stroke: "#a78bfa", label: "Created" },
  accepted: { stroke: "#38bdf8", label: "Accepted" },
} as const;

const CHART_WIDTH = 720;
const CHART_HEIGHT = 320;
const MARGIN = { top: 20, right: 20, bottom: 40, left: 48 };
const PLOT_WIDTH = CHART_WIDTH - MARGIN.left - MARGIN.right;
const PLOT_HEIGHT = CHART_HEIGHT - MARGIN.top - MARGIN.bottom;

type HoverState = {
  index: number;
  label: string;
  created: number;
  accepted: number;
  x: number;
  crosshairX: number;
  y: number;
  flip: boolean;
  createdScreen: { x: number; y: number };
  acceptedScreen: { x: number; y: number };
  crosshairTop: number;
  crosshairBottom: number;
};

function indexFromPlotX(plotX: number, count: number) {
  if (count <= 1) return 0;
  const ratio = Math.max(0, Math.min(1, plotX / PLOT_WIDTH));
  return Math.round(ratio * (count - 1));
}

function AnimatedLine({
  path,
  stroke,
  animationKey,
  delayMs = 0,
}: {
  path: string;
  stroke: string;
  animationKey: string;
  delayMs?: number;
}) {
  const pathRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const element = pathRef.current;
    if (!element || !path) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      element.style.opacity = "1";
      return;
    }

    element.style.opacity = "0";
    const timeout = window.setTimeout(() => {
      element.style.transition = "opacity 0.45s ease";
      element.style.opacity = "1";
    }, delayMs);

    return () => window.clearTimeout(timeout);
  }, [path, animationKey, delayMs]);

  if (!path) return null;

  return (
    <path
      ref={pathRef}
      d={path}
      fill="none"
      stroke={stroke}
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="project-chart-line"
    />
  );
}

export function ProjectStatisticsChart({
  data,
  period,
  onPeriodChange,
}: {
  data: ProjectChartData;
  period: ChartPeriod;
  onPeriodChange: (period: ChartPeriod) => void;
}) {
  const [hover, setHover] = useState<HoverState | null>(null);

  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const series = data[period];

  const yMax = useMemo(
    () => chartYAxisMax(series.created, series.accepted),
    [series.accepted, series.created],
  );
  const yTicks = useMemo(() => chartYAxisTicks(yMax), [yMax]);

  const toPlotPoints = useCallback(
    (values: number[]) =>
      seriesToPoints(values, PLOT_WIDTH, PLOT_HEIGHT, yMax).map((point) => ({
        x: point.x + MARGIN.left,
        y: point.y + MARGIN.top,
      })),
    [yMax],
  );

  const createdPoints = useMemo(
    () => toPlotPoints(series.created),
    [series.created, toPlotPoints],
  );
  const acceptedPoints = useMemo(
    () => toPlotPoints(series.accepted),
    [series.accepted, toPlotPoints],
  );

  const createdLine = buildSmoothLinePath(createdPoints, MARGIN.top + PLOT_HEIGHT, MARGIN.top);
  const acceptedLine = buildSmoothLinePath(acceptedPoints, MARGIN.top + PLOT_HEIGHT, MARGIN.top);

  const createdTotal = series.created.reduce((sum, value) => sum + value, 0);
  const acceptedTotal = series.accepted.reduce((sum, value) => sum + value, 0);

  const xLabelStep = Math.max(1, Math.ceil(series.labels.length / 8));

  const updateHover = useCallback(
    (clientX: number, clientY: number) => {
      const svg = svgRef.current;
      const wrap = wrapRef.current;
      if (!svg || !wrap || series.labels.length === 0) return;

      const ctm = svg.getScreenCTM();
      if (!ctm) return;

      const point = svg.createSVGPoint();
      point.x = clientX;
      point.y = clientY;
      const svgPoint = point.matrixTransform(ctm.inverse());
      const plotX = svgPoint.x - MARGIN.left;

      if (plotX < 0 || plotX > PLOT_WIDTH) {
        setHover(null);
        return;
      }

      const index = indexFromPlotX(plotX, series.labels.length);
      const wrapRect = wrap.getBoundingClientRect();
      const anchorX = createdPoints[index]?.x ?? MARGIN.left;
      const createdY = createdPoints[index]?.y ?? MARGIN.top;
      const acceptedY = acceptedPoints[index]?.y ?? MARGIN.top;
      const anchorY = Math.min(createdY, acceptedY);

      const toScreen = (x: number, y: number) => {
        const svgCoord = svg.createSVGPoint();
        svgCoord.x = x;
        svgCoord.y = y;
        const screen = svgCoord.matrixTransform(ctm);
        return { x: screen.x - wrapRect.left, y: screen.y - wrapRect.top };
      };

      const anchor = toScreen(anchorX, anchorY);
      const createdScreen = toScreen(createdPoints[index]?.x ?? anchorX, createdY);
      const acceptedScreen = toScreen(acceptedPoints[index]?.x ?? anchorX, acceptedY);

      let tooltipX = anchor.x;
      const flip = tooltipX > wrapRect.width - 160;
      tooltipX = Math.max(72, Math.min(wrapRect.width - 72, tooltipX));

      setHover({
        index,
        label: series.labels[index] ?? "",
        created: series.created[index] ?? 0,
        accepted: series.accepted[index] ?? 0,
        x: tooltipX,
        crosshairX: anchor.x,
        y: anchor.y,
        flip,
        createdScreen,
        acceptedScreen,
        crosshairTop: toScreen(anchorX, MARGIN.top).y,
        crosshairBottom: toScreen(anchorX, MARGIN.top + PLOT_HEIGHT).y,
      });
    },
    [acceptedPoints, createdPoints, series.accepted, series.created, series.labels],
  );

  const handleMouseMove = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      updateHover(event.clientX, event.clientY);
    },
    [updateHover],
  );

  const handleMouseLeave = useCallback(() => {
    setHover(null);
  }, []);

  const handlePeriodChange = (next: ChartPeriod) => {
    onPeriodChange(next);
    setHover(null);
  };

  return (
    <div className="project-chart">
      <div className="project-chart-header">
        <div>
          <h3 className="project-chart-title">Quote activity</h3>
          <p className="project-chart-subtitle">
            Created vs accepted portal quotes over time.
          </p>
        </div>

        <div className="project-chart-periods" role="tablist" aria-label="Chart period">
          {PERIODS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={period === item.id}
              className={`project-chart-period${period === item.id ? " is-active" : ""}`}
              onClick={() => handlePeriodChange(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="project-chart-summary">
        <span className="project-chart-summary-item">
          <span className="project-chart-legend-dot is-created" aria-hidden />
          {SERIES.created.label}: <strong>{createdTotal}</strong>
        </span>
        <span className="project-chart-summary-item">
          <span className="project-chart-legend-dot is-accepted" aria-hidden />
          {SERIES.accepted.label}: <strong>{acceptedTotal}</strong>
        </span>
      </div>

      <div
        ref={wrapRef}
        className={`project-chart-canvas-wrap${hover ? " is-hovering" : ""}`}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <svg
          ref={svgRef}
          className="project-chart-canvas"
          viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label={`Project chart showing created and accepted quotes by ${period}`}
        >
          <rect
            x={MARGIN.left}
            y={MARGIN.top}
            width={PLOT_WIDTH}
            height={PLOT_HEIGHT}
            className="project-chart-plot-bg"
            rx="4"
          />

          {yTicks.map((tick) => {
            const y = MARGIN.top + PLOT_HEIGHT - (tick / yMax) * PLOT_HEIGHT;
            return (
              <g key={tick}>
                {tick !== 0 ? (
                  <line
                    x1={MARGIN.left}
                    x2={CHART_WIDTH - MARGIN.right}
                    y1={y}
                    y2={y}
                    className="project-chart-grid-line"
                  />
                ) : null}
                <text
                  x={MARGIN.left - 12}
                  y={y + 4}
                  className="project-chart-axis-label project-chart-axis-label-y"
                  textAnchor="end"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          <AnimatedLine
            path={acceptedLine}
            stroke={SERIES.accepted.stroke}
            animationKey={`${period}-accepted-line`}
            delayMs={40}
          />
          <AnimatedLine
            path={createdLine}
            stroke={SERIES.created.stroke}
            animationKey={`${period}-created-line`}
          />

          {series.labels.map((label, index) => {
            if (index % xLabelStep !== 0 && index !== series.labels.length - 1) return null;
            const x =
              series.labels.length <= 1
                ? MARGIN.left + PLOT_WIDTH / 2
                : MARGIN.left + (index / (series.labels.length - 1)) * PLOT_WIDTH;
            return (
              <text
                key={`${label}-${index}`}
                x={x}
                y={CHART_HEIGHT - 10}
                className="project-chart-axis-label project-chart-axis-label-x"
                textAnchor="middle"
              >
                {label}
              </text>
            );
          })}
        </svg>

        {hover ? (
          <div className="project-chart-overlay" aria-hidden>
            <div
              className="project-chart-crosshair-html"
              style={{
                left: hover.crosshairX,
                top: hover.crosshairTop,
                height: hover.crosshairBottom - hover.crosshairTop,
              }}
            />
            <div
              className="project-chart-dot-html is-created"
              style={{ left: hover.createdScreen.x, top: hover.createdScreen.y }}
            />
            <div
              className="project-chart-dot-html is-accepted"
              style={{ left: hover.acceptedScreen.x, top: hover.acceptedScreen.y }}
            />
          </div>
        ) : null}

        {hover ? (
          <div
            className={`project-chart-tooltip${hover.flip ? " is-flip" : ""}`}
            style={{ left: hover.x, top: hover.y }}
            role="status"
            aria-live="polite"
          >
            <p className="project-chart-tooltip-head">{hover.label}</p>
            <ul className="project-chart-tooltip-rows">
              <li>
                <span className="project-chart-legend-dot is-created" aria-hidden />
                <span>
                  {SERIES.created.label}: <strong>{hover.created}</strong>
                </span>
              </li>
              <li>
                <span className="project-chart-legend-dot is-accepted" aria-hidden />
                <span>
                  {SERIES.accepted.label}: <strong>{hover.accepted}</strong>
                </span>
              </li>
            </ul>
          </div>
        ) : null}
      </div>
    </div>
  );
}
