"use client";

import { LOGIC_TEST_PREFIX } from "@/lib/backoffice-sections";

export function QuoteProposalActions({ quoteId }: { quoteId: string }) {
  function openPreviewPage() {
    window.open(`${LOGIC_TEST_PREFIX}/quotes/${quoteId}/preview`, "_blank", "noopener,noreferrer");
  }

  return (
    <section className="glass-card accent-top-line p-6 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold tracking-wide text-accent-lt uppercase">
            Proposal document
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-paper-dk">
            Generate a proposal from the NextSpan template using this quote&apos;s address, customer
            details, and total price.
          </p>
        </div>

        <button
          type="button"
          className="rounded-lg border border-accent/40 bg-accent/10 px-4 py-2 text-sm font-medium text-accent-lt transition hover:bg-accent/20"
          onClick={openPreviewPage}
        >
          View proposal
        </button>
      </div>
    </section>
  );
}
