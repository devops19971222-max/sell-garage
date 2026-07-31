"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { ViewerProgressState } from "./viewer-progress-types";

type Props = {
  visible: boolean;
  progress: ViewerProgressState;
  variantLabel?: string;
};

type LoadingPhase = {
  title: string;
  detail: string;
};

function resolvePhase(pct: number, variantLabel?: string): LoadingPhase {
  if (pct < 12) {
    return {
      title: "Starting preview",
      detail: variantLabel ? `Preparing ${variantLabel} model` : "Initializing WebGL canvas",
    };
  }
  if (pct < 45) {
    return {
      title: "Environment setup",
      detail: "Applying lighting and reflections",
    };
  }
  if (pct < 78) {
    return {
      title: "Building geometry",
      detail: variantLabel ? `Assembling ${variantLabel} structure` : "Generating carport meshes",
    };
  }
  if (pct < 100) {
    return {
      title: "Finalizing preview",
      detail: "Almost ready to interact",
    };
  }
  return { title: "Ready", detail: "Live 3D preview" };
}

function resolvedAssetCount(progress: ViewerProgressState, pct: number) {
  if (progress.total <= 0) return null;
  if (progress.loaded >= progress.total) return progress.total;
  const estimated = Math.ceil((pct / 100) * progress.total);
  return Math.min(progress.total, Math.max(progress.loaded, estimated));
}

export function ViewerLoader({ visible, progress, variantLabel }: Props) {
  const [displayPct, setDisplayPct] = useState(0);
  const targetRef = useRef(0);
  const visibleRef = useRef(visible);

  targetRef.current = Math.min(100, Math.max(0, progress.progress));

  useEffect(() => {
    if (visible && !visibleRef.current) {
      setDisplayPct(0);
    }
    visibleRef.current = visible;
  }, [visible]);

  useEffect(() => {
    let frame = 0;

    const tick = () => {
      setDisplayPct((current) => {
        const target = targetRef.current;
        const delta = target - current;

        if (Math.abs(delta) < 0.25) return target;
        if (delta > 0) return current + Math.max(1.2, delta * 0.18);
        return current + delta * 0.35;
      });

      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  const rounded = Math.round(displayPct);
  const phase = resolvePhase(displayPct, variantLabel);
  const assetCount = resolvedAssetCount(progress, displayPct);
  const assetHint =
    progress.total > 0 && assetCount !== null
      ? `${assetCount} of ${progress.total} resource${progress.total === 1 ? "" : "s"} loaded`
      : null;

  return (
    <div
      className={`viewer-loader ${visible ? "" : "is-hidden"}`}
      aria-hidden={!visible}
      role="status"
      aria-live="polite"
      aria-busy={visible}
      aria-label={`${phase.title}, ${rounded} percent complete`}
    >
      <div className="viewer-loader-panel">
        <div
          className="circle-spin-loading viewer-spinner"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={rounded}
          style={{ "--viewer-progress": displayPct } as CSSProperties}
        >
          <svg viewBox="0 0 120 120" className="viewer-spinner-svg" aria-hidden="true">
            <defs>
              <linearGradient id="viewer-spinner-outer-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f0884a" />
                <stop offset="55%" stopColor="#e06b2e" />
                <stop offset="100%" stopColor="#c4561f" />
              </linearGradient>
              <linearGradient id="viewer-spinner-inner-grad" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#f6b07a" />
                <stop offset="100%" stopColor="#e06b2e" />
              </linearGradient>
            </defs>
            <circle className="viewer-spinner-track" cx="60" cy="60" r="48" />
            <circle className="viewer-spinner-outer" cx="60" cy="60" r="48" />
            <circle className="viewer-spinner-inner" cx="60" cy="60" r="36" />
          </svg>

          <div className="viewer-loader-pct">
            <span className="viewer-loader-pct-value">{rounded}</span>
            <span className="viewer-loader-pct-unit">%</span>
          </div>
        </div>

        <div className="viewer-loader-copy">
          <p className="viewer-loader-title">{phase.title}</p>
          <p className="viewer-loader-detail">{phase.detail}</p>
        </div>

        <div className="viewer-loader-bar" aria-hidden="true">
          <span className="viewer-loader-bar-fill" style={{ width: `${displayPct}%` }} />
        </div>

        {assetHint ? <p className="viewer-loader-meta">{assetHint}</p> : null}
      </div>
    </div>
  );
}
