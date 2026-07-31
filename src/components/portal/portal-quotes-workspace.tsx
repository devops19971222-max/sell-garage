"use client";

import { PortalImage } from "@/components/portal/portal-image";
import { PortalQuotesList } from "@/components/portal/portal-quotes-list";
import { PORTAL_IMAGES } from "@/constants/portal-images";
import {
  isPortalOngoingProject,
  type SerializedPortalProjectListItem,
} from "@/lib/serialize-portal-project";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";

type PortalQuotesWorkspaceProps = {
  quotes: SerializedPortalProjectListItem[];
  proposalCount: number;
  declinedCount: number;
  signedCount: number;
  awaitingCount: number;
  acceptedCount: number;
};

type QuoteFilter = "all" | "proposal" | "declined" | "signed" | "processing" | "accepted";

const FILTER_COPY: Record<
  QuoteFilter,
  { title: string; lead: string; emptyTitle: string; emptyDetail: string }
> = {
  all: {
    title: "Your quotes",
    lead: "Open any quote to review pricing, update site details, or download your proposal.",
    emptyTitle: "No quotes yet",
    emptyDetail: "Start a carport configuration to create your first quote.",
  },
  proposal: {
    title: "Proposals",
    lead: "Quotes ready to review before you order.",
    emptyTitle: "No proposals to review",
    emptyDetail: "When new quotes are ready, they’ll show up here for review.",
  },
  declined: {
    title: "Declined quotes",
    lead: "Quotes that were not moved forward.",
    emptyTitle: "No declined quotes",
    emptyDetail: "That’s a good sign — nothing has been declined in your workspace.",
  },
  signed: {
    title: "Signed quotes",
    lead: "Contracts signed — deposit still due.",
    emptyTitle: "No signed quotes awaiting deposit",
    emptyDetail: "After you sign a contract, it will appear here until the deposit is paid.",
  },
  processing: {
    title: "Processing",
    lead: "Signed quotes with payment still under review.",
    emptyTitle: "Nothing processing",
    emptyDetail: "Quotes awaiting payment review will appear in this list.",
  },
  accepted: {
    title: "Accepted quotes",
    lead: "Deposit paid — ready for the next production step.",
    emptyTitle: "No accepted quotes yet",
    emptyDetail: "Quotes move here after the deposit clears.",
  },
};

function formatMoney(value: number) {
  return `$${value.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
}

function sumOngoingPaymentTotals(quotes: SerializedPortalProjectListItem[]) {
  let paidAmountUsd = 0;
  let remainingBalanceUsd = 0;
  let ongoingCount = 0;

  for (const quote of quotes) {
    if (!isPortalOngoingProject(quote.status, quote.depositState)) continue;
    ongoingCount += 1;
    if (quote.paidAmountUsd != null) paidAmountUsd += quote.paidAmountUsd;
    if (quote.remainingBalanceUsd != null) remainingBalanceUsd += quote.remainingBalanceUsd;
  }

  return {
    ongoingCount,
    paidAmountUsd: Math.round(paidAmountUsd * 100) / 100,
    remainingBalanceUsd: Math.round(remainingBalanceUsd * 100) / 100,
  };
}

function FilterEmptyIcon({ filter }: { filter: QuoteFilter }) {
  if (filter === "declined") {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.75" />
        <path
          d="m9 9 6 6M15 9l-6 6"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (filter === "processing") {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.75" />
        <path
          d="M12 7v5l3 2"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (filter === "signed") {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M5 12h14M12 5v14"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        <path
          d="m8 16 2.2 2.2L16 12.4"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (filter === "accepted") {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="m22 2-7 20-4-9-9-4 20-7Z"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (filter === "proposal") {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4 11.5-11.5Z"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M7 4h10a2 2 0 0 1 2 2v14l-7-3.5L5 20V6a2 2 0 0 1 2-2Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function matchesQuoteFilter(quote: SerializedPortalProjectListItem, filter: QuoteFilter) {
  switch (filter) {
    case "proposal":
      return quote.status === "DRAFT" || quote.status === "SENT";
    case "declined":
      return quote.status === "REJECTED";
    case "signed":
      return quote.status === "SIGNED" && quote.depositState !== "checking";
    case "processing":
      return quote.status === "SIGNED" && quote.depositState === "checking";
    case "accepted":
      return quote.status === "ACCEPTED";
    default:
      return true;
  }
}

function QuoteMetricIcon({ children }: { children: ReactNode }) {
  return <span className="portal-quotes-metric-icon">{children}</span>;
}

function QuoteMetric({
  label,
  value,
  detail,
  icon,
  active,
  onSelect,
}: {
  label: string;
  value: number;
  detail: string;
  icon: ReactNode;
  active: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      className={cn("portal-quotes-metric", active && "is-active")}
      aria-pressed={active}
      onClick={onSelect}
    >
      <QuoteMetricIcon>{icon}</QuoteMetricIcon>
      <div className="portal-quotes-metric-copy">
        <p className="portal-quotes-metric-value">{value}</p>
        <p className="portal-quotes-metric-label">{label}</p>
        <p className="portal-quotes-metric-detail">{detail}</p>
      </div>
    </button>
  );
}

export function PortalQuotesWorkspace({
  quotes,
  proposalCount,
  declinedCount,
  signedCount,
  awaitingCount,
  acceptedCount,
}: PortalQuotesWorkspaceProps) {
  const [filter, setFilter] = useState<QuoteFilter>("all");

  const filteredQuotes = useMemo(
    () => quotes.filter((quote) => matchesQuoteFilter(quote, filter)),
    [quotes, filter],
  );
  const paymentTotals = useMemo(() => sumOngoingPaymentTotals(quotes), [quotes]);
  const copy = FILTER_COPY[filter];

  if (quotes.length === 0) {
    return (
      <section className="portal-quotes-workspace">
        <div className="portal-quotes-workspace-inner mx-auto max-w-6xl px-6 pb-16 pt-10 lg:pb-20 lg:pt-12">
          <div className="portal-projects-empty portal-quotes-empty">
            <div className="portal-projects-empty-media">
              <PortalImage
                src={PORTAL_IMAGES.hero}
                alt="Premium NextSpan solar carport at golden hour"
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="absolute inset-0"
              />
              <div className="portal-projects-empty-shade" aria-hidden />
            </div>
            <div className="portal-projects-empty-body">
              <span className="portal-eyebrow">Get started</span>
              <h2 className="portal-section-title mt-3 text-left">Your first quote awaits</h2>
              <p className="portal-section-lead mt-3 text-left">
                Configure a carport, request a quote, and we&apos;ll save everything here — pricing,
                site details, and proposal downloads.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/carports" className="portal-btn-primary px-6 py-2.5">
                  Browse carports
                </Link>
                <Link href="/carports/vetro/build" className="portal-btn-secondary px-6 py-2.5">
                  Start building
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="portal-quotes-workspace">
      <div className="portal-quotes-workspace-inner mx-auto max-w-6xl px-6 pb-16 lg:pb-20">
        <div className="portal-quotes-panel">
          <div className="portal-quotes-metrics" role="tablist" aria-label="Filter quotes">
            <QuoteMetric
              label="Total quotes"
              value={quotes.length}
              detail="Saved in your workspace"
              active={filter === "all"}
              onSelect={() => setFilter("all")}
              icon={
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M7 4h10a2 2 0 0 1 2 2v14l-7-3.5L5 20V6a2 2 0 0 1 2-2Z"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinejoin="round"
                  />
                </svg>
              }
            />
            <QuoteMetric
              label="Proposal"
              value={proposalCount}
              detail={proposalCount > 0 ? "Ready to review" : "Start from Carports"}
              active={filter === "proposal"}
              onSelect={() => setFilter("proposal")}
              icon={
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4 11.5-11.5Z"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              }
            />
            <QuoteMetric
              label="Declined"
              value={declinedCount}
              detail={declinedCount > 0 ? "Quotes not moved forward" : "None declined"}
              active={filter === "declined"}
              onSelect={() => setFilter("declined")}
              icon={
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.75" />
                  <path
                    d="m9 9 6 6M15 9l-6 6"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                  />
                </svg>
              }
            />
            <QuoteMetric
              label="Signed"
              value={signedCount}
              detail={signedCount > 0 ? "Deposit due" : "None signed yet"}
              active={filter === "signed"}
              onSelect={() => setFilter("signed")}
              icon={
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M14 3h5v5M14 8l6-6M10 14l-6 6M10 20H5v-5"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              }
            />
            <QuoteMetric
              label="Processing"
              value={awaitingCount}
              detail={awaitingCount > 0 ? "Payment under review" : "None processing"}
              active={filter === "processing"}
              onSelect={() => setFilter("processing")}
              icon={
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.75" />
                  <path
                    d="M12 7v5l3 2"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              }
            />
            <QuoteMetric
              label="Accepted"
              value={acceptedCount}
              detail={acceptedCount > 0 ? "Deposit paid" : "None accepted yet"}
              active={filter === "accepted"}
              onSelect={() => setFilter("accepted")}
              icon={
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="m22 2-7 20-4-9-9-4 20-7Z"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinejoin="round"
                  />
                </svg>
              }
            />
          </div>

          <header className="portal-quotes-section">
            <div className="portal-quotes-section-copy">
              <h2 className="portal-quotes-section-title">{copy.title}</h2>
              <p className="portal-quotes-section-lead">{copy.lead}</p>
            </div>
            {paymentTotals.ongoingCount > 0 ? (
              <dl className="portal-quotes-payment-totals" aria-label="Ongoing project payments">
                <div className="portal-quotes-payment-total">
                  <dt>Paid</dt>
                  <dd>{formatMoney(paymentTotals.paidAmountUsd)}</dd>
                </div>
                <div className="portal-quotes-payment-total">
                  <dt>Remaining</dt>
                  <dd>{formatMoney(paymentTotals.remainingBalanceUsd)}</dd>
                </div>
              </dl>
            ) : null}
          </header>

          {filteredQuotes.length > 0 ? (
            <PortalQuotesList quotes={filteredQuotes} />
          ) : (
            <div className="portal-quotes-filter-empty">
              <div className="portal-quotes-filter-empty-icon">
                <FilterEmptyIcon filter={filter} />
              </div>
              <p className="portal-quotes-filter-empty-eyebrow">Workspace</p>
              <h3 className="portal-quotes-filter-empty-title">{copy.emptyTitle}</h3>
              <p className="portal-quotes-filter-empty-detail">{copy.emptyDetail}</p>
              {filter !== "all" ? (
                <button
                  type="button"
                  className="portal-quotes-filter-empty-action"
                  onClick={() => setFilter("all")}
                >
                  View all quotes
                </button>
              ) : (
                <Link href="/carports" className="portal-quotes-filter-empty-action">
                  Browse carports
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
