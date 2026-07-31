"use client";

import { PortalLoadingScreen } from "@/components/portal/portal-loading-screen";
import { createPortal } from "react-dom";

type PortalLoadingOverlayProps = {
  title?: string;
  detail?: string;
};

/** Client-only portal overlay; skip SSR so click feedback is immediate. */
export function PortalLoadingOverlay({ title, detail }: PortalLoadingOverlayProps = {}) {
  if (typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <div className="portal-loading-overlay">
      <PortalLoadingScreen title={title} detail={detail} />
    </div>,
    document.body,
  );
}
