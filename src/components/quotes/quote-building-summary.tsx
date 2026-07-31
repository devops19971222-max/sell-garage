"use client";

import { QuoteEquipmentSection } from "@/components/quotes/quote-equipment-section";
import { QuoteFootingsSection } from "@/components/quotes/quote-footings-section";
import { QuoteLaborSection } from "@/components/quotes/quote-labor-section";
import { QuoteMaterialSection } from "@/components/quotes/quote-material-section";
import { formatCurrency } from "@/lib/utils";
import {
  formatBuildingAngle,
  formatBuildingClearHeight,
} from "@/constants/building-appearance-fields";
import type { QuoteBreakdowns } from "@/domain/quote-breakdowns";
import { displayValue } from "@/lib/quote-display";
import type { SerializedQuoteBuilding } from "@/lib/serialize-quote-building";
import { useState } from "react";

const BUILDING_SECTIONS = [
  { category: "Material", totalKey: "materialTotalUsd" as const },
  { category: "Labor", totalKey: "laborTotalUsd" as const },
  { category: "Footings", totalKey: "footingsTotalUsd" as const },
  { category: "Equipment", totalKey: "equipmentTotalUsd" as const },
];

function hasPositiveTotal(value: number | null | undefined) {
  return value != null && Number.isFinite(value) && value > 0;
}

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      className={`h-5 w-5 shrink-0 text-muted transition-transform duration-200 ${open ? "rotate-180" : ""}`}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M5.23 7.21a.75.75 0 011.06.02L10 10.94l3.71-3.71a.75.75 0 111.06 1.06l-4.24 4.25a.75.75 0 01-1.06 0L5.21 8.29a.75.75 0 01.02-1.08z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export function QuoteBuildingSummary({
  building,
  breakdowns,
  defaultOpen = false,
}: {
  building: SerializedQuoteBuilding;
  breakdowns: QuoteBreakdowns | null;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const panelId = `building-panel-${building.id}`;

  return (
    <section className="glass-card relative overflow-hidden">
      <button
        type="button"
        className="flex w-full items-start justify-between gap-4 p-6 text-left transition hover:bg-surface-raised/30 sm:p-8"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((current) => !current)}
      >
        <div className="flex min-w-0 items-start gap-4">
          <ChevronIcon open={open} />
          <div className="min-w-0">
            <span className="status-badge is-accent">Building {building.label}</span>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-paper">
              {building.productCode} · {building.structureType}
            </h2>
            <p className="mt-2 text-sm text-paper-dk">
              {building.parkingSpaces} parking spaces · {building.footingType}
              {building.prevailingWage ? " · Prevailing wage" : ""}
            </p>
          </div>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-xs uppercase tracking-[0.16em] text-muted">Building selling price</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-paper">
            {building.sellingPriceUsd != null ? formatCurrency(building.sellingPriceUsd) : "—"}
          </p>
        </div>
      </button>

      {open ? (
        <div id={panelId} className="border-t border-line px-6 pb-6 sm:px-8 sm:pb-8">
          <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
            <div className="rounded-xl border border-line bg-surface-raised/60 px-4 py-3">
              <dt className="text-xs uppercase tracking-wider text-muted">Solar</dt>
              <dd className="mt-1 font-semibold text-paper">{displayValue(building.solarOrNonSolar)}</dd>
            </div>
            <div className="rounded-xl border border-line bg-surface-raised/60 px-4 py-3">
              <dt className="text-xs uppercase tracking-wider text-muted">Total sq ft</dt>
              <dd className="mt-1 font-semibold tabular-nums text-paper">
                {building.totalSqFt ? building.totalSqFt.toLocaleString() : "—"}
              </dd>
            </div>
            <div className="rounded-xl border border-line bg-surface-raised/60 px-4 py-3">
              <dt className="text-xs uppercase tracking-wider text-muted">Finish</dt>
              <dd className="mt-1 font-semibold text-paper">{displayValue(building.finish)}</dd>
            </div>
            <div className="rounded-xl border border-line bg-surface-raised/60 px-4 py-3">
              <dt className="text-xs uppercase tracking-wider text-muted">Color</dt>
              <dd className="mt-1 font-semibold text-paper">{displayValue(building.color)}</dd>
            </div>
            <div className="rounded-xl border border-line bg-surface-raised/60 px-4 py-3">
              <dt className="text-xs uppercase tracking-wider text-muted">Trim</dt>
              <dd className="mt-1 font-semibold text-paper">{displayValue(building.trim)}</dd>
            </div>
            <div className="rounded-xl border border-line bg-surface-raised/60 px-4 py-3">
              <dt className="text-xs uppercase tracking-wider text-muted">Angle</dt>
              <dd className="mt-1 font-semibold text-paper">
                {formatBuildingAngle(building.angleDegrees)}
              </dd>
            </div>
            <div className="rounded-xl border border-line bg-surface-raised/60 px-4 py-3">
              <dt className="text-xs uppercase tracking-wider text-muted">Clear height</dt>
              <dd className="mt-1 font-semibold text-paper">
                {formatBuildingClearHeight(building.clearHeightFt)}
              </dd>
            </div>
          </dl>

          <section className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {BUILDING_SECTIONS.filter(({ totalKey }) => hasPositiveTotal(building[totalKey])).map(
              ({ category, totalKey }) => (
                <div key={category} className="rounded-xl border border-line bg-surface-raised/60 p-4">
                  <p className="text-xs uppercase tracking-wider text-muted">{category}</p>
                  <p className="mt-1 text-lg font-semibold tabular-nums text-paper">
                    {formatCurrency(building[totalKey]!)}
                  </p>
                </div>
              ),
            )}
          </section>

          {breakdowns ? (
            <section className="mt-6 grid gap-6">
              {hasPositiveTotal(building.materialTotalUsd) ? (
                <QuoteMaterialSection
                  material={breakdowns.material}
                  totalUsd={building.materialTotalUsd}
                />
              ) : null}
              {breakdowns.labor && hasPositiveTotal(building.laborTotalUsd) ? (
                <QuoteLaborSection labor={breakdowns.labor} totalUsd={building.laborTotalUsd} />
              ) : null}
              {hasPositiveTotal(building.footingsTotalUsd) ? (
                <QuoteFootingsSection
                  footings={breakdowns.footings}
                  totalUsd={building.footingsTotalUsd}
                />
              ) : null}
              {breakdowns.equipment && hasPositiveTotal(building.equipmentTotalUsd) ? (
                <QuoteEquipmentSection
                  equipment={breakdowns.equipment}
                  totalUsd={building.equipmentTotalUsd}
                />
              ) : null}
            </section>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
