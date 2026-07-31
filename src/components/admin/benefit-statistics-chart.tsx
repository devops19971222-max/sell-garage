"use client";

import {
  AnimatedArea,
  AnimatedLine,
} from "@/components/admin/benefit-statistics-chart-paths";
import {
  CHART_HEIGHT,
  CHART_WIDTH,
  formatChartCurrency,
  indexFromPlotX,
  mapSeriesToPlotPoints,
  MARGIN,
  PERIODS,
  PLOT_HEIGHT,
  PLOT_WIDTH,
  SERIES,
  type HoverState,
} from "@/components/admin/benefit-statistics-chart-config";
import {
  buildSmoothAreaPath,
  buildSmoothLinePath,
  chartYAxisMax,
  chartYAxisTicks,
  seriesToPoints,
  type BenefitChartData,
  type ChartPeriod,
} from "@/lib/project-chart-series";
import { useCallback, useId, useMemo, useRef, useState } from "react";

export function BenefitStatisticsChart({
  data,
  currency,
}: {
  data: BenefitChartData;
  currency: string;
}) {
  const [period, setPeriod] = useState<ChartPeriod>("month");
  const [hover, setHover] = useState<HoverState | null>(null);
  const chartId = useId().replace(/:/g, "");

  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const series = data[period];

  const yMax = useMemo(
    () => chartYAxisMax(series.benefit, series.amount),
    [series.amount, series.benefit],
  );
  const yTicks = useMemo(() => chartYAxisTicks(yMax), [yMax]);

  const toPlotPoints = useCallback(
    (values: number[]) =>
      mapSeriesToPlotPoints(seriesToPoints(values, PLOT_WIDTH, PLOT_HEIGHT, yMax)),
    [yMax],
  );

  const benefitPoints = useMemo(
    () => toPlotPoints(series.benefit),
    [series.benefit, toPlotPoints],
  );
  const amountPoints = useMemo(
    () => toPlotPoints(series.amount),
    [series.amount, toPlotPoints],
  );

  const benefitLine = buildSmoothLinePath(benefitPoints, MARGIN.top + PLOT_HEIGHT, MARGIN.top);
  const amountLine = buildSmoothLinePath(amountPoints, MARGIN.top + PLOT_HEIGHT, MARGIN.top);
  const benefitArea = buildSmoothAreaPath(benefitPoints, MARGIN.top + PLOT_HEIGHT);
  const amountArea = buildSmoothAreaPath(amountPoints, MARGIN.top + PLOT_HEIGHT);

  const benefitTotal = series.benefit.reduce((sum, value) => sum + value, 0);
  const amountTotal = series.amount.reduce((sum, value) => sum + value, 0);

  const lastIndex = series.labels.length - 1;
  const xLabelStep = Math.max(1, Math.ceil(series.labels.length / 8));
  const prevStepIndex = Math.floor(lastIndex / xLabelStep) * xLabelStep;
  const showLastLabel = lastIndex % xLabelStep !== 0 && lastIndex - prevStepIndex >= xLabelStep;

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
      const anchorX = benefitPoints[index]?.x ?? MARGIN.left;
      const benefitY = benefitPoints[index]?.y ?? MARGIN.top;
      const amountY = amountPoints[index]?.y ?? MARGIN.top;
      const anchorY = Math.min(benefitY, amountY);

      const toScreen = (x: number, y: number) => {
        const svgCoord = svg.createSVGPoint();
        svgCoord.x = x;
        svgCoord.y = y;
        const screen = svgCoord.matrixTransform(ctm);
        return { x: screen.x - wrapRect.left, y: screen.y - wrapRect.top };
      };

      const anchor = toScreen(anchorX, anchorY);
      const benefitScreen = toScreen(benefitPoints[index]?.x ?? anchorX, benefitY);
      const amountScreen = toScreen(amountPoints[index]?.x ?? anchorX, amountY);

      let tooltipX = anchor.x;
      const flip = tooltipX > wrapRect.width - 180;
      tooltipX = Math.max(80, Math.min(wrapRect.width - 80, tooltipX));

      setHover({
        index,
        label: series.labels[index] ?? "",
        benefit: series.benefit[index] ?? 0,
        amount: series.amount[index] ?? 0,
        x: tooltipX,
        crosshairX: anchor.x,
        y: anchor.y,
        flip,
        benefitScreen,
        amountScreen,
        crosshairTop: toScreen(anchorX, MARGIN.top).y,
        crosshairBottom: toScreen(anchorX, MARGIN.top + PLOT_HEIGHT).y,
      });
    },
    [amountPoints, benefitPoints, series.amount, series.benefit, series.labels],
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
    setPeriod(next);
    setHover(null);
  };

  return (
    <div className="project-chart project-chart--benefit">
      <div className="project-chart-header">
        <div>
          <h3 className="project-chart-title">Accepted margin</h3>
          <p className="project-chart-subtitle">
            Margin and accepted sales over time.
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
          <span className="project-chart-legend-dot is-benefit" aria-hidden />
          {SERIES.benefit.label}: <strong>{formatChartCurrency(benefitTotal, currency)}</strong>
        </span>
        <span className="project-chart-summary-item">
          <span className="project-chart-legend-dot is-amount" aria-hidden />
          {SERIES.amount.label}: <strong>{formatChartCurrency(amountTotal, currency)}</strong>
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
          aria-label={`Benefit chart showing benefit and project amount by ${period}`}
        >
          <defs>
            <linearGradient id={`${chartId}-benefit-area`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={SERIES.benefit.stroke} stopOpacity="0.32" />
              <stop offset="100%" stopColor={SERIES.benefit.stroke} stopOpacity="0" />
            </linearGradient>
            <linearGradient id={`${chartId}-amount-area`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={SERIES.amount.stroke} stopOpacity="0.28" />
              <stop offset="100%" stopColor={SERIES.amount.stroke} stopOpacity="0" />
            </linearGradient>
          </defs>

          <rect
            x={MARGIN.left}
            y={MARGIN.top}
            width={PLOT_WIDTH}
            height={PLOT_HEIGHT}
            className="project-chart-plot-bg"
            rx="4"
          />

          {yTicks.map((tick, tickIndex) => {
            const y = MARGIN.top + PLOT_HEIGHT - (tick / yMax) * PLOT_HEIGHT;
            return (
              <g key={`${tick}-${tickIndex}`}>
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
                  {formatChartCurrency(tick, currency)}
                </text>
              </g>
            );
          })}

          <AnimatedArea
            path={amountArea}
            fill={`url(#${chartId}-amount-area)`}
            animationKey={`${period}-amount-area`}
            delayMs={180}
          />
          <AnimatedArea
            path={benefitArea}
            fill={`url(#${chartId}-benefit-area)`}
            animationKey={`${period}-benefit-area`}
            delayMs={120}
          />
          <AnimatedLine
            path={amountLine}
            stroke={SERIES.amount.stroke}
            animationKey={`${period}-amount-line`}
            delayMs={80}
          />
          <AnimatedLine
            path={benefitLine}
            stroke={SERIES.benefit.stroke}
            animationKey={`${period}-benefit-line`}
            delayMs={40}
          />

          {series.labels.map((label, index) => {
            if (index % xLabelStep !== 0 && !(showLastLabel && index === lastIndex)) return null;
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
              className="project-chart-dot-html is-benefit"
              style={{ left: hover.benefitScreen.x, top: hover.benefitScreen.y }}
            />
            <div
              className="project-chart-dot-html is-amount"
              style={{ left: hover.amountScreen.x, top: hover.amountScreen.y }}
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
                <span className="project-chart-legend-dot is-benefit" aria-hidden />
                <span>
                  {SERIES.benefit.label}:{" "}
                  <strong>{formatChartCurrency(hover.benefit, currency)}</strong>
                </span>
              </li>
              <li>
                <span className="project-chart-legend-dot is-amount" aria-hidden />
                <span>
                  {SERIES.amount.label}:{" "}
                  <strong>{formatChartCurrency(hover.amount, currency)}</strong>
                </span>
              </li>
            </ul>
          </div>
        ) : null}
      </div>
    </div>
  );
}
