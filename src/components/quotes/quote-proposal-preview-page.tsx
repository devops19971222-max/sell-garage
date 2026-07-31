"use client";

import Link from "next/link";
import { ProposalPdfViewer } from "@/components/quotes/proposal-pdf-viewer";
import { Spinner } from "@/components/ui/spinner";
import { useCallback, useEffect, useState } from "react";

type PreviewState =
  | { status: "loading" }
  | { status: "ready"; blob: Blob }
  | { status: "error"; message: string; canDownloadDocx?: boolean };

async function downloadDocx(quoteId: string) {
  const response = await fetch(`/api/backoffice/quotes/${quoteId}/proposal?disposition=attachment`);

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(payload?.error ?? "Failed to download proposal");
  }

  const blob = await response.blob();
  const disposition = response.headers.get("Content-Disposition") ?? "";
  const filenameMatch = disposition.match(/filename="([^"]+)"/);
  const filename = filenameMatch?.[1] ?? "proposal.docx";
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function QuoteProposalPreviewPage({
  quoteId,
  reference,
  backHref,
}: {
  quoteId: string;
  reference: string;
  backHref: string;
}) {
  const [state, setState] = useState<PreviewState>({ status: "loading" });

  const loadProposal = useCallback(async () => {
    setState({ status: "loading" });

    try {
      const response = await fetch(`/api/backoffice/quotes/${quoteId}/proposal?format=pdf&disposition=inline`);

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        const message = payload?.error ?? "Failed to generate proposal preview";
        setState({
          status: "error",
          message,
          canDownloadDocx: response.status === 503,
        });
        return;
      }

      const blob = await response.blob();
      setState({ status: "ready", blob });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to generate proposal preview";
      setState({ status: "error", message });
    }
  }, [quoteId]);

  useEffect(() => {
    void loadProposal();
  }, [loadProposal]);

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-ink">
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-4 border-b border-line bg-surface/95 px-4 py-3 sm:px-6">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted">Proposal preview</p>
          <h1 className="mt-1 text-lg font-semibold text-paper">{reference}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="rounded-lg border border-line px-3 py-1.5 text-sm font-medium text-paper-dk transition hover:bg-surface-raised/80 disabled:cursor-not-allowed disabled:opacity-60"
            onClick={loadProposal}
            disabled={state.status === "loading"}
          >
            {state.status === "loading" ? "Generating…" : "Refresh"}
          </button>
          <Link
            href={backHref}
            className="rounded-lg border border-accent/40 bg-accent/10 px-3 py-1.5 text-sm font-medium text-accent-lt transition hover:bg-accent/20"
          >
            Back to quote
          </Link>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col">
        {state.status === "loading" ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-12 text-center">
            <Spinner size="lg" />
            <p className="text-sm text-paper-dk">Converting proposal to PDF for preview…</p>
          </div>
        ) : null}

        {state.status === "error" ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-12 text-center">
            <p className="max-w-lg rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              {state.message}
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                className="rounded-lg border border-accent/40 bg-accent/10 px-4 py-2 text-sm font-medium text-accent-lt transition hover:bg-accent/20"
                onClick={loadProposal}
              >
                Try again
              </button>
              {state.canDownloadDocx ? (
                <button
                  type="button"
                  className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-paper-dk transition hover:bg-surface-raised/80"
                  onClick={() => void downloadDocx(quoteId).catch((error) => {
                    const message =
                      error instanceof Error ? error.message : "Failed to download proposal";
                    window.alert(message);
                  })}
                >
                  Download Word file
                </button>
              ) : null}
            </div>
          </div>
        ) : null}

        {state.status === "ready" ? (
          <ProposalPdfViewer blob={state.blob} className="flex-1" />
        ) : null}
      </div>
    </div>
  );
}
