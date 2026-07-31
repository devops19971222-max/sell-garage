"use client";

import {
  acceptedProductBreakdownTotal,
  type AcceptedProductBreakdownSlice,
} from "@/lib/accepted-product-breakdown";
import { useId, useMemo, useState } from "react";

const GAP_DEG = 2;

function segmentGapCount(segmentCount: number) {
  return segmentCount > 1 ? GAP_DEG : 0;
}

function polarToCartesian(cx: number, cy: number, radius: number, angleDeg: number) {
  const angleRad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(angleRad),
    y: cy + radius * Math.sin(angleRad),
  };
}

function describeDonutSegment(
  cx: number,
  cy: number,
  innerRadius: number,
  outerRadius: number,
  startAngle: number,
  endAngle: number,
) {
  const sweep = endAngle - startAngle;
  if (sweep <= 0) return "";

  if (sweep >= 359.99) {
    const mid = startAngle + 180;
    const outerA = polarToCartesian(cx, cy, outerRadius, startAngle);
    const outerB = polarToCartesian(cx, cy, outerRadius, mid);
    const innerA = polarToCartesian(cx, cy, innerRadius, mid);
    const innerB = polarToCartesian(cx, cy, innerRadius, startAngle);
    return [
      `M ${outerA.x.toFixed(2)} ${outerA.y.toFixed(2)}`,
      `A ${outerRadius} ${outerRadius} 0 1 1 ${outerB.x.toFixed(2)} ${outerB.y.toFixed(2)}`,
      `A ${outerRadius} ${outerRadius} 0 1 1 ${outerA.x.toFixed(2)} ${outerA.y.toFixed(2)}`,
      `L ${innerB.x.toFixed(2)} ${innerB.y.toFixed(2)}`,
      `A ${innerRadius} ${innerRadius} 0 1 0 ${innerA.x.toFixed(2)} ${innerA.y.toFixed(2)}`,
      `A ${innerRadius} ${innerRadius} 0 1 0 ${innerB.x.toFixed(2)} ${innerB.y.toFixed(2)}`,
      "Z",
    ].join(" ");
  }

  const outerStart = polarToCartesian(cx, cy, outerRadius, startAngle);
  const outerEnd = polarToCartesian(cx, cy, outerRadius, endAngle);
  const innerStart = polarToCartesian(cx, cy, innerRadius, endAngle);
  const innerEnd = polarToCartesian(cx, cy, innerRadius, startAngle);
  const largeArc = sweep > 180 ? 1 : 0;

  return [
    `M ${outerStart.x.toFixed(2)} ${outerStart.y.toFixed(2)}`,
    `A ${outerRadius} ${outerRadius} 0 ${largeArc} 1 ${outerEnd.x.toFixed(2)} ${outerEnd.y.toFixed(2)}`,
    `L ${innerStart.x.toFixed(2)} ${innerStart.y.toFixed(2)}`,
    `A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${innerEnd.x.toFixed(2)} ${innerEnd.y.toFixed(2)}`,
    "Z",
  ].join(" ");
}

function segmentGradientId(chartId: string, sliceId: string) {
  return `${chartId}-grad-${sliceId.replace(/\|/g, "-")}`;
}

export function AcceptedProductRadialChart({
  slices,
}: {
  slices: AcceptedProductBreakdownSlice[];
}) {
  const chartId = useId().replace(/:/g, "");
  const [activeId, setActiveId] = useState<string | null>(null);
  const total = acceptedProductBreakdownTotal(slices);

  const segments = useMemo(() => {
    const nonZero = slices.filter((slice) => slice.count > 0);
    if (total <= 0 || nonZero.length === 0) return [];

    const gapPerSegment = segmentGapCount(nonZero.length);
    const gapTotal = nonZero.length * gapPerSegment;
    const availableSweep = 360 - gapTotal;
    let cursor = -90;

    return nonZero.map((slice) => {
      const sweep = (slice.count / total) * availableSweep;
      const startAngle = cursor;
      const endAngle = cursor + sweep;
      cursor = endAngle + gapPerSegment;
      return { slice, startAngle, endAngle };
    });
  }, [slices, total]);

  const cx = 100;
  const cy = 100;
  const innerRadius = 58;
  const outerRadius = 94;
  const hubRadius = innerRadius - 9;
  const trackPath = describeDonutSegment(cx, cy, innerRadius, outerRadius, 0, 359.99);
  const activeSlice = slices.find((slice) => slice.id === activeId);
  const centerValue = activeSlice?.count ?? total;
  const centerLabel = activeSlice?.label.toLowerCase() ?? "accepted";
  
  return (
    <div className="accepted-product-radial">
      <p className="accepted-product-radial-title">Accepted mix</p>
      <p className="accepted-product-radial-copy">Carport product and structure mix</p>

      <div className="accepted-product-radial-chart-wrap">
        <svg
          className="accepted-product-radial-chart"
          viewBox="0 0 200 200"
          role="img"
          aria-label={`Accepted product mix radial chart with ${total} structures`}
        >
          <defs>
            {segments.map(({ slice }) => (
              <radialGradient
                key={slice.id}
                id={segmentGradientId(chartId, slice.id)}
                cx={cx}
                cy={cy}
                r={outerRadius}
                gradientUnits="userSpaceOnUse"
              >
                <stop
                  offset={`${((innerRadius / outerRadius) * 100).toFixed(1)}%`}
                  stopColor={slice.color}
                  stopOpacity="0.82"
                />
                <stop offset="100%" stopColor={slice.color} stopOpacity="1" />
              </radialGradient>
            ))}
          </defs>

          {trackPath ? (
            <path d={trackPath} className="accepted-product-radial-track accepted-product-radial-track--animate" />
          ) : null}

          <circle cx={cx} cy={cy} r={hubRadius} className="accepted-product-radial-hub accepted-product-radial-hub--animate" />

          <circle
            cx={cx}
            cy={cy}
            r={innerRadius - 4}
            className="accepted-product-radial-inner-ring accepted-product-radial-inner-ring--animate"
            fill="none"
          />

          {segments.map(({ slice, startAngle, endAngle }, index) => {
            const path = describeDonutSegment(cx, cy, innerRadius, outerRadius, startAngle, endAngle);
            const isActive = activeId === slice.id;
            const isDimmed = activeId != null && !isActive;

            return (
              <path
                key={slice.id}
                d={path}
                fill={`url(#${segmentGradientId(chartId, slice.id)})`}
                className={`accepted-product-radial-segment accepted-product-radial-segment--animate${isActive ? " is-active" : ""}${isDimmed ? " is-dimmed" : ""}`}
                style={{ animationDelay: `${140 + index * 90}ms` }}
                onMouseEnter={() => setActiveId(slice.id)}
                onMouseLeave={() => setActiveId(null)}
              />
            );
          })}

          <text
            x={cx}
            y={cy - 4}
            className="accepted-product-radial-center-value accepted-product-radial-center--animate"
            textAnchor="middle"
          >
            {centerValue}
          </text>
          <text
            x={cx}
            y={cy + 14}
            className="accepted-product-radial-center-label accepted-product-radial-center--animate"
            textAnchor="middle"
          >
            {centerLabel}
          </text>
        </svg>
      </div>

      <ul className="accepted-product-radial-legend">
        {slices.map((slice, index) => {
          const percent = total > 0 ? Math.round((slice.count / total) * 100) : 0;
          return (
            <li
              key={slice.id}
              className={`accepted-product-radial-legend-item accepted-product-radial-legend-item--animate${slice.count === 0 ? " is-zero" : ""}${activeId === slice.id ? " is-active" : ""}`}
              style={{ animationDelay: `${320 + index * 35}ms` }}
              onMouseEnter={() => setActiveId(slice.id)}
              onMouseLeave={() => setActiveId(null)}
            >
              <span
                className="accepted-product-radial-legend-dot"
                style={{ backgroundColor: slice.color }}
                aria-hidden
              />
              <span className="accepted-product-radial-legend-label">{slice.label}</span>
              <span
                className="accepted-product-radial-legend-pill"
                style={{
                  color: slice.color,
                  backgroundColor: `color-mix(in srgb, ${slice.color} 16%, transparent)`,
                  borderColor: `color-mix(in srgb, ${slice.color} 32%, transparent)`,
                }}
              >
                {percent}%
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
