"use client";

import { PortalImage } from "@/components/portal/portal-image";
import type { CarportRenderView } from "@/constants/portal-carport-renders";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

type CarportRenderViewerProps = {
  productName: string;
  structureLabel: string;
  render: CarportRenderView;
};

export function CarportRenderViewer({
  productName,
  structureLabel,
  render,
}: CarportRenderViewerProps) {
  const [displaySrc, setDisplaySrc] = useState(render.src);
  const [isFading, setIsFading] = useState(false);

  useEffect(() => {
    if (render.src === displaySrc) return;

    setIsFading(true);
    const timer = window.setTimeout(() => {
      setDisplaySrc(render.src);
      setIsFading(false);
    }, 180);

    return () => window.clearTimeout(timer);
  }, [displaySrc, render.src]);

  return (
    <section
      className="portal-build-preview"
      aria-label={`${productName} carport render preview`}
    >
      <div className="portal-build-preview-glow" aria-hidden />

      <div className="portal-build-preview-frame">
        <div className="portal-build-preview-stage">
          <span className="portal-build-preview-live">
            <span className="portal-build-preview-live-dot" aria-hidden />
            Live preview
          </span>

          <div
            className={cn("portal-build-preview-image-wrap", isFading && "is-fading")}
            style={{
              filter: render.filter,
              transform: `scale(${render.scale})`,
            }}
          >
            <PortalImage
              src={displaySrc}
              alt={render.alt}
              fill
              sizes="(max-width: 1280px) 100vw, 1152px"
              priority
              className="absolute inset-0 portal-build-preview-image"
            />
          </div>

          <div className="portal-build-preview-shade" aria-hidden />

          <div className="portal-build-preview-footer">
            <div className="portal-build-preview-meta">
              <span className="portal-build-preview-name">{productName}</span>
              <span className="portal-build-preview-type">{structureLabel}</span>
            </div>

            {render.badges.length > 0 ? (
              <div className="portal-build-preview-badges">
                {render.badges.map((badge) => (
                  <span
                    key={badge.label}
                    className={cn(
                      "portal-build-preview-badge",
                      badge.tone === "accent" && "is-accent",
                    )}
                  >
                    {badge.label}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
