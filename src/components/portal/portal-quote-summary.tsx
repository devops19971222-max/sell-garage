import Link from "next/link";
import { PortalProposalActions } from "@/components/portal/portal-proposal-actions";
import { PortalQuoteDetailActions } from "@/components/portal/portal-quote-detail-actions";
import { PortalQuoteInfoCards } from "@/components/portal/portal-quote-info-cards";
import {
  displayValue,
  formatBuildingSummary,
  formatQuoteSiteAddressLines,
} from "@/lib/quote-display";
import { serializePortalQuoteContact } from "@/lib/portal-quote-form";
import type { PortalDepositState } from "@/lib/portal-deposit-state";
import { isContractLockedQuoteStatus } from "@/domain/quote-status";
import {
  portalQuoteStatusClass,
  portalQuoteStatusLabel,
} from "@/lib/portal-quote-display";
import { formatCurrency } from "@/lib/utils";
import { serializeQuoteBuilding } from "@/lib/serialize-quote-building";
import type { getQuoteById } from "@/server/quotes/quote.repository";

type QuoteWithRelations = NonNullable<Awaited<ReturnType<typeof getQuoteById>>>;

export function PortalQuoteSummary({
  quote,
  depositState = "none",
}: {
  quote: QuoteWithRelations;
  depositState?: PortalDepositState;
}) {
  const buildings = quote.buildings.length > 0 ? quote.buildings : [];
  const addressLines = formatQuoteSiteAddressLines(quote);
  const sellingPriceUsd =
    quote.sellingPriceUsd != null ? Number(quote.sellingPriceUsd) : 0;

  return (
    <div className="portal-quote-detail grid gap-6">
      <section className="portal-project-detail-hero">
        <div className="portal-project-detail-hero-top">
          <div>
            <Link href="/quotes" className="portal-inline-link text-sm">
              ← Back to quotes
            </Link>
            <div className="portal-project-detail-hero-meta">
              <span className={portalQuoteStatusClass(quote.status, depositState)}>
                {portalQuoteStatusLabel(quote.status, depositState)}
              </span>
              <span className="portal-project-detail-hero-ref">{quote.reference}</span>
            </div>
            <h1 className="portal-section-title mt-3 text-left">
              {quote.projectName?.trim() || addressLines?.[0] || quote.reference}
            </h1>
            <p className="portal-section-lead mt-2 max-w-2xl text-left">
              {formatBuildingSummary(quote, "portal")}
            </p>
          </div>
          <div className="text-right">
            <p className="portal-project-detail-price-label">Estimated price</p>
            <p className="portal-project-detail-price-value">
              {sellingPriceUsd > 0 ? formatCurrency(sellingPriceUsd) : "—"}
            </p>
          </div>
        </div>
      </section>

      <PortalQuoteInfoCards
        quote={serializePortalQuoteContact(quote)}
        editable={!isContractLockedQuoteStatus(quote.status)}
      />

      {buildings.length > 0 ? (
        <section className="portal-quote-buildings" aria-labelledby="portal-quote-buildings-title">
          <header className="portal-quote-buildings-header">
            <div className="portal-quote-buildings-header-copy">
              <p className="portal-quote-buildings-eyebrow">Quote configuration</p>
              <h2 id="portal-quote-buildings-title" className="portal-quote-buildings-title">
                Buildings
              </h2>
            </div>
            <span className="portal-quote-buildings-count">
              {buildings.length} {buildings.length === 1 ? "building" : "buildings"}
            </span>
          </header>
          <div className="portal-quote-buildings-list">
            {buildings.map((building) => {
              const serialized = serializeQuoteBuilding(building);
              return (
                <article key={building.id} className="portal-value-card portal-quote-building-card">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-semibold text-[var(--portal-text)]">
                        Building {serialized.label}
                      </h3>
                      <p className="mt-1 text-sm text-[var(--portal-text-muted)]">
                        {serialized.productCode} · {serialized.structureType} ·{" "}
                        {serialized.parkingSpaces} spaces
                      </p>
                    </div>
                    <p className="text-xl font-semibold tabular-nums text-[var(--portal-accent)]">
                      {serialized.sellingPriceUsd
                        ? formatCurrency(Number(serialized.sellingPriceUsd))
                        : "—"}
                    </p>
                  </div>
                  <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-4">
                    <div>
                      <dt className="portal-project-card-label">Finish</dt>
                      <dd className="mt-1 text-[var(--portal-text)]">
                        {displayValue(serialized.finish)}
                      </dd>
                    </div>
                    <div>
                      <dt className="portal-project-card-label">Footing</dt>
                      <dd className="mt-1 text-[var(--portal-text)]">
                        {displayValue(serialized.footingType)}
                      </dd>
                    </div>
                    <div>
                      <dt className="portal-project-card-label">Clear height</dt>
                      <dd className="mt-1 text-[var(--portal-text)]">
                        {serialized.clearHeightFt ? `${serialized.clearHeightFt} ft` : "—"}
                      </dd>
                    </div>
                    <div>
                      <dt className="portal-project-card-label">Sq ft</dt>
                      <dd className="mt-1 text-[var(--portal-text)]">
                        {serialized.totalSqFt ? serialized.totalSqFt.toLocaleString() : "—"}
                      </dd>
                    </div>
                  </dl>
                </article>
              );
            })}
          </div>
        </section>
      ) : null}

      <PortalProposalActions quoteId={quote.id} />

      <PortalQuoteDetailActions
        quoteId={quote.id}
        status={quote.status}
        depositState={depositState}
      />
    </div>
  );
}
