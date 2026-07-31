"use client";

import dynamic from "next/dynamic";
import type { CSSProperties } from "react";

function ViewerFallback() {
  return (
    <div className="grid-viewer relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-[#11151c]">
      <div className="viewer-loader" aria-busy="true" role="status">
        <div className="viewer-loader-panel">
          <div className="circle-spin-loading viewer-spinner" style={{ "--viewer-progress": 0 } as CSSProperties}>
            <svg viewBox="0 0 120 120" className="viewer-spinner-svg" aria-hidden="true">
              <defs>
                <linearGradient id="viewer-spinner-outer-grad-fallback" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#f0884a" />
                  <stop offset="55%" stopColor="#e06b2e" />
                  <stop offset="100%" stopColor="#c4561f" />
                </linearGradient>
                <linearGradient id="viewer-spinner-inner-grad-fallback" x1="0%" y1="100%" x2="100%" y2="0%">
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
                style={{ stroke: "url(#viewer-spinner-outer-grad-fallback)" }}
              />
              <circle
                className="viewer-spinner-inner"
                cx="60"
                cy="60"
                r="36"
                style={{ stroke: "url(#viewer-spinner-inner-grad-fallback)" }}
              />
            </svg>
            <div className="viewer-loader-pct">
              <span className="viewer-loader-pct-value">0</span>
              <span className="viewer-loader-pct-unit">%</span>
            </div>
          </div>
          <div className="viewer-loader-copy">
            <p className="viewer-loader-title">Starting preview</p>
            <p className="viewer-loader-detail">Initializing 3D engine</p>
          </div>
          <div className="viewer-loader-bar" aria-hidden="true">
            <span className="viewer-loader-bar-fill" style={{ width: "0%" }} />
          </div>
        </div>
      </div>
    </div>
  );
}

const CarportViewerDynamic = dynamic(() => import("./carport-viewer"), {
  ssr: false,
  loading: ViewerFallback,
});

export { CarportViewerDynamic as CarportViewer };
