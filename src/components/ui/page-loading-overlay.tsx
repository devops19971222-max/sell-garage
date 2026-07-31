"use client";

import { BrandSpinner } from "@/components/ui/brand-spinner";
import { createPortal } from "react-dom";
import { useEffect, useState } from "react";

export function PageLoadingOverlay({
  title,
  detail,
  spinnerId = "page-loading",
}: {
  title: string;
  detail: string;
  spinnerId?: string;
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const content = (
    <div
      className="page-loading-overlay fixed inset-0 z-50 flex items-center justify-center"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="quote-detail-loading-panel mx-4 w-full max-w-sm px-8 py-10">
        <div className="viewer-loader-panel calculator-loading-panel mx-auto">
          <BrandSpinner id={spinnerId} />
          <div className="viewer-loader-copy">
            <p className="viewer-loader-title">{title}</p>
            <p className="viewer-loader-detail">{detail}</p>
          </div>
          <div className="viewer-loader-bar" aria-hidden="true">
            <span className="viewer-loader-bar-fill viewer-loader-bar-fill--indeterminate" />
          </div>
        </div>
      </div>
    </div>
  );

  if (!mounted) {
    return null;
  }

  return createPortal(content, document.body);
}
