"use client";

import { useId, useMemo, useState } from "react";

const GAP_DEG = 2;

const SLICES = {
  draft: { id: "draft", color: "#fbbf24", label: "Proposal" },
  signed: { id: "signed", color: "#f0884a", label: "Signed" },
  accepted: { id: "accepted", color: "#38bdf8", label: "Accepted" },
} as const;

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
  return `${chartId}-grad-${sliceId}`;
}

export function ProjectStatusAreaPanel({
  draftCount,
  signedCount,
  acceptedCount,
}: {
  draftCount: number;
  signedCount: number;
  acceptedCount: number;
}) {
  const chartId = useId().replace(/:/g, "");
  const [activeId, setActiveId] = useState<string | null>(null);

  const slices = useMemo(
    () => [
      { ...SLICES.draft, count: draftCount },
      { ...SLICES.signed, count: signedCount },
      { ...SLICES.accepted, count: acceptedCount },
    ],
    [acceptedCount, draftCount, signedCount],
  );

  const total = draftCount + signedCount + acceptedCount;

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
  const centerLabel = activeSlice?.label.toLowerCase() ?? "quotes";

  return (
    <div className="project-status-mix">
      <p className="project-status-mix-title">Quote pipeline</p>
      <p className="project-status-mix-copy">Proposal, signed, and accepted counts</p>

      <div className="project-status-mix-chart-wrap">
        <svg
          className="project-status-mix-chart"
          viewBox="0 0 200 200"
          role="img"
          aria-label={`Quote pipeline donut chart with ${total} portal quotes`}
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
            <path d={trackPath} className="project-status-mix-track project-status-mix-track--animate" />
          ) : null}

          <circle cx={cx} cy={cy} r={hubRadius} className="project-status-mix-hub project-status-mix-hub--animate" />

          <circle
            cx={cx}
            cy={cy}
            r={innerRadius - 4}
            className="project-status-mix-inner-ring project-status-mix-inner-ring--animate"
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
                className={`project-status-mix-segment project-status-mix-segment--animate${isActive ? " is-active" : ""}${isDimmed ? " is-dimmed" : ""}`}
                style={{ animationDelay: `${140 + index * 90}ms` }}
                onMouseEnter={() => setActiveId(slice.id)}
                onMouseLeave={() => setActiveId(null)}
              />
            );
          })}

          <text
            x={cx}
            y={cy - 4}
            className="project-status-mix-center-value project-status-mix-center--animate"
            textAnchor="middle"
          >
            {centerValue}
          </text>
          <text
            x={cx}
            y={cy + 14}
            className="project-status-mix-center-label project-status-mix-center--animate"
            textAnchor="middle"
          >
            {centerLabel}
          </text>
        </svg>
      </div>

      <ul className="project-status-mix-legend">
        {slices.map((slice, index) => {
          const percent = total > 0 ? Math.round((slice.count / total) * 100) : 0;
          return (
            <li
              key={slice.id}
              className={`project-status-mix-legend-item${slice.count === 0 ? " is-zero" : ""}${activeId === slice.id ? " is-active" : ""}`}
              style={{ animationDelay: `${320 + index * 40}ms` }}
              onMouseEnter={() => setActiveId(slice.id)}
              onMouseLeave={() => setActiveId(null)}
            >
              <span
                className="project-status-mix-legend-dot"
                style={{ backgroundColor: slice.color }}
                aria-hidden
              />
              <span className="project-status-mix-legend-label">{slice.label}</span>
              <span
                className="project-status-mix-legend-pill"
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
