import { PortalLoadingLogo } from "@/components/brand/portal-loading-logo";
import type { CSSProperties } from "react";

type BrandSpinnerProps = {
  id?: string;
  progress?: number;
  className?: string;
};

export function BrandSpinner({ id = "brand", progress, className }: BrandSpinnerProps) {
  const outerGradId = `${id}-spinner-outer-grad`;
  const innerGradId = `${id}-spinner-inner-grad`;
  const isIndeterminate = progress === undefined;
  const clampedProgress = Math.min(100, Math.max(0, progress ?? 0));

  return (
    <div
      className={`circle-spin-loading viewer-spinner${isIndeterminate ? " viewer-spinner--indeterminate" : ""}${className ? ` ${className}` : ""}`}
      style={{ "--viewer-progress": clampedProgress } as CSSProperties}
      aria-hidden="true"
    >
      <svg viewBox="0 0 120 120" className="viewer-spinner-svg">
        <defs>
          <linearGradient id={outerGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f0884a" />
            <stop offset="55%" stopColor="#e06b2e" />
            <stop offset="100%" stopColor="#c4561f" />
          </linearGradient>
          <linearGradient id={innerGradId} x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#f6b07a" />
            <stop offset="100%" stopColor="#e06b2e" />
          </linearGradient>
        </defs>
        <circle className="viewer-spinner-track" cx="60" cy="60" r="48" />
        <circle
          className="viewer-spinner-outer"
          cx="60"
          cy="60"
          r="48"
          style={{ stroke: `url(#${outerGradId})` }}
        />
        <circle
          className="viewer-spinner-inner"
          cx="60"
          cy="60"
          r="36"
          style={{ stroke: `url(#${innerGradId})` }}
        />
      </svg>

      {isIndeterminate ? (
        <div className="viewer-loader-pct">
          <span className="viewer-loader-brand-mark" aria-hidden>
            <PortalLoadingLogo size="md" className="viewer-loader-brand-logo" />
          </span>
        </div>
      ) : (
        <div className="viewer-loader-pct">
          <span className="viewer-loader-pct-value">{Math.round(clampedProgress)}</span>
          <span className="viewer-loader-pct-unit">%</span>
        </div>
      )}
    </div>
  );
}
