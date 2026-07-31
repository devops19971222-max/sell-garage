"use client";

import { PortalLoadingOverlay } from "@/components/portal/portal-loading-overlay";
import { useState } from "react";

type DownloadState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; message: string };

function getFilenameFromDisposition(disposition: string | null, fallback: string) {
  const utf8Match = disposition?.match(/filename\*=UTF-8''([^;]+)/i);
  if (utf8Match?.[1]) {
    return decodeURIComponent(utf8Match[1]);
  }

  const filenameMatch = disposition?.match(/filename="([^"]+)"/i);
  if (filenameMatch?.[1]) {
    return filenameMatch[1];
  }

  return fallback;
}

async function downloadProposal(url: string, fallbackFilename: string) {
  const response = await fetch(url);

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(payload?.error ?? "Failed to download proposal");
  }

  const blob = await response.blob();
  const filename = getFilenameFromDisposition(
    response.headers.get("Content-Disposition"),
    fallbackFilename,
  );
  const objectUrl = URL.createObjectURL(blob);

  try {
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = filename;
    link.click();
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function PortalProposalActions({ quoteId }: { quoteId: string }) {
  const [downloadState, setDownloadState] = useState<DownloadState>({ status: "idle" });
  const pdfUrl = `/api/portal/quotes/${quoteId}/proposal?format=pdf&disposition=attachment`;

  async function handleDownloadPdf() {
    setDownloadState({ status: "loading" });

    try {
      await downloadProposal(pdfUrl, "proposal.pdf");
      setDownloadState({ status: "idle" });
    } catch (error) {
      setDownloadState({
        status: "error",
        message: error instanceof Error ? error.message : "Failed to download proposal",
      });
    }
  }

  const isDownloading = downloadState.status === "loading";

  return (
    <>
      <section className="portal-callout">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-[var(--portal-text)]">
              Proposal document
            </h2>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[var(--portal-text-muted)]">
              Download a proposal with your site details, configuration summary, and estimated price.
            </p>
            {downloadState.status === "error" ? (
              <p className="mt-3 text-sm text-red-600" role="alert">
                {downloadState.message}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              className="portal-btn-primary px-4 py-2.5 disabled:cursor-not-allowed disabled:opacity-60"
              onClick={() => void handleDownloadPdf()}
              disabled={isDownloading}
            >
              {isDownloading ? "Preparing PDF..." : "Download PDF"}
            </button>
          </div>
        </div>
      </section>

      {isDownloading ? (
        <PortalLoadingOverlay
          title="Preparing PDF"
          detail="Generating your proposal and starting the download"
        />
      ) : null}
    </>
  );
}
