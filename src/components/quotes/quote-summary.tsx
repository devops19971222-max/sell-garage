import { QuoteBuildingSummary } from "@/components/quotes/quote-building-summary";
import { QuoteProposalActions } from "@/components/quotes/quote-proposal-actions";
import type { QuoteBreakdowns } from "@/domain/quote-breakdowns";
import { displayValue, formatBuildingSummary, formatQuoteTelephone } from "@/lib/quote-display";
import { portalQuoteStatusLabel } from "@/lib/portal-quote-display";
import { formatCurrency } from "@/lib/utils";
import { serializeQuoteBuilding } from "@/lib/serialize-quote-building";
import type { getQuoteById } from "@/server/quotes/quote.repository";

import type { ReactNode } from "react";

type QuoteWithRelations = NonNullable<Awaited<ReturnType<typeof getQuoteById>>>;

const QUOTE_SECTIONS = [
  { category: "Material", totalKey: "materialTotalUsd" as const },
  { category: "Labor", totalKey: "laborTotalUsd" as const },
  { category: "Footings", totalKey: "footingsTotalUsd" as const },
  { category: "Equipment", totalKey: "equipmentTotalUsd" as const },
];

function hasPositiveTotal(value: unknown) {
  const amount = Number(value);
  return Number.isFinite(amount) && amount > 0;
}

function QuoteInfoSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-line bg-surface-raised/60 p-4 sm:p-5">
      <h2 className="text-sm font-semibold tracking-wide text-accent-lt uppercase">{title}</h2>
      <dl className="mt-4 grid gap-4 sm:grid-cols-2">{children}</dl>
    </div>
  );
}

function QuoteInfoField({
  label,
  value,
  className,
}: {
  label: string;
  value?: string | null;
  className?: string;
}) {
  return (
    <div className={className}>
      <dt className="text-xs font-medium uppercase tracking-wider text-muted">{label}</dt>
      <dd className="mt-1 text-sm font-medium text-paper">{displayValue(value)}</dd>
    </div>
  );
}

export function QuoteSummary({
  quote,
  buildingBreakdowns,
}: {
  quote: QuoteWithRelations;
  buildingBreakdowns: Record<string, QuoteBreakdowns>;
}) {
  const buildings =
    quote.buildings.length > 0
      ? quote.buildings
      : [];

  return (
    <div className="grid gap-6">
      <section className="glass-card accent-top-line relative overflow-hidden p-6 sm:p-8">
        <div
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-[0.06]"
          style={{ backgroundImage: "url(/images/blueprint-texture.png)" }}
          aria-hidden="true"
        />
        <div className="relative flex flex-wrap items-start justify-between gap-6">
          <div>
            <span className="status-badge is-accent">Quote</span>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-paper">{quote.reference}</h1>
            {quote.projectName?.trim() ? (
              <p className="mt-1 text-lg font-medium text-paper">{quote.projectName.trim()}</p>
            ) : null}
            <p className="mt-2 text-sm text-paper-dk">{formatBuildingSummary(quote)}</p>
          </div>
          <div className="text-right">
            <p className="text-xs uppercase tracking-[0.16em] text-muted">Project selling price</p>
            <p className="mt-1 text-3xl font-bold tabular-nums text-paper">
              {quote.sellingPriceUsd ? formatCurrency(Number(quote.sellingPriceUsd)) : "—"}
            </p>
          </div>
        </div>

        <div className="relative mt-8 grid gap-4 lg:grid-cols-2">
          <QuoteInfoSection title="Site address">
            <QuoteInfoField label="Street name" value={quote.streetName} />
            <QuoteInfoField label="Exterior number" value={quote.exteriorNumber} />
            <QuoteInfoField label="City" value={quote.city} />
            <QuoteInfoField label="ZIP code" value={quote.zipCode} />
            <QuoteInfoField label="State" value={quote.state} />
            <QuoteInfoField label="Reference" value={quote.deliveryReference} />
            <QuoteInfoField label="Other" value={quote.deliveryOther} className="sm:col-span-2" />
          </QuoteInfoSection>

          <QuoteInfoSection title="Customer">
            <QuoteInfoField label="Contact Name" value={quote.customerName} />
            <QuoteInfoField label="Company" value={quote.customerCompany} />
            <QuoteInfoField
              label="Address"
              value={quote.customerAddress}
              className="sm:col-span-2"
            />
            <QuoteInfoField label="City" value={quote.customerCity} />
            <QuoteInfoField label="State" value={quote.customerState} />
            <QuoteInfoField label="ZIP code" value={quote.customerZipCode} />
            <QuoteInfoField label="Interior number" value={quote.customerInteriorNumber} />
            <QuoteInfoField label="Telephone" value={formatQuoteTelephone(quote.telephone)} />
            <QuoteInfoField label="Email" value={quote.email} />
          </QuoteInfoSection>
        </div>

        <dl className="relative mt-4 grid gap-4 text-sm sm:grid-cols-4">
          <div className="rounded-xl border border-line bg-surface-raised/60 px-4 py-3">
            <dt className="text-xs uppercase tracking-wider text-muted">Buildings</dt>
            <dd className="mt-1 font-semibold tabular-nums text-paper">
              {buildings.length > 0 ? buildings.length : 1}
            </dd>
          </div>
          <div className="rounded-xl border border-line bg-surface-raised/60 px-4 py-3">
            <dt className="text-xs uppercase tracking-wider text-muted">Total sq ft</dt>
            <dd className="mt-1 font-semibold tabular-nums text-paper">
              {quote.totalSqFt ? quote.totalSqFt.toLocaleString() : "—"}
            </dd>
          </div>
          <div className="rounded-xl border border-line bg-surface-raised/60 px-4 py-3">
            <dt className="text-xs uppercase tracking-wider text-muted">Subtotal</dt>
            <dd className="mt-1 font-semibold tabular-nums text-paper">
              {quote.subtotalUsd ? formatCurrency(Number(quote.subtotalUsd)) : "—"}
            </dd>
          </div>
          <div className="rounded-xl border border-line bg-surface-raised/60 px-4 py-3">
            <dt className="text-xs uppercase tracking-wider text-muted">Status</dt>
            <dd className="mt-1 font-semibold text-paper">
              {portalQuoteStatusLabel(quote.status)}
            </dd>
          </div>
        </dl>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {QUOTE_SECTIONS.filter(({ totalKey }) => hasPositiveTotal(quote[totalKey])).map(
          ({ category, totalKey }) => (
            <div key={category} className="glass-card glass-card-hover accent-top-line p-4">
              <p className="text-xs uppercase tracking-wider text-muted">
                Project {category.toLowerCase()}
              </p>
              <p className="mt-1 text-xl font-semibold tabular-nums text-paper">
                {formatCurrency(Number(quote[totalKey]))}
              </p>
            </div>
          ),
        )}
      </section>

      {buildings.length > 0 ? (
        <section className="grid gap-6">
          {buildings.map((building, index) => (
            <QuoteBuildingSummary
              key={building.id}
              building={serializeQuoteBuilding(building)}
              breakdowns={buildingBreakdowns[building.id] ?? null}
              defaultOpen={index === 0}
            />
          ))}
        </section>
      ) : (
        <section className="glass-card px-5 py-6 text-sm text-muted">
          Building details are unavailable for this quote.
        </section>
      )}

      <QuoteProposalActions quoteId={quote.id} />

      <section className="glass-card accent-top-line border border-accent/30 p-6 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold tracking-wide text-accent-lt uppercase">
              Project total
            </h2>
            <p className="mt-1 text-sm text-paper-dk">
              Combined selling price for all buildings on this quote.
            </p>
          </div>
          <p className="text-3xl font-bold tabular-nums text-paper">
            {quote.sellingPriceUsd ? formatCurrency(Number(quote.sellingPriceUsd)) : "—"}
          </p>
        </div>
      </section>
    </div>
  );
}
