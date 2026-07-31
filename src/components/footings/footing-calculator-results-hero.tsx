"use client";

import { CalculatorStatTile } from "@/components/calculator/calculator-stat-tile";
import { FootingDerivedQuantitiesTiles } from "@/components/footings/footing-derived-quantities-tiles";
import type { FootingResult } from "@/components/footings/footing-calculator-types";
import { AdminCard } from "@/components/admin/admin-card";
import { formatCurrency } from "@/lib/utils";

type FootingCalculatorResultsHeroProps = {
  result: FootingResult;
  footingType: string;
  productCode: string;
};

export function FootingCalculatorResultsHero({
  result,
  footingType,
  productCode,
}: FootingCalculatorResultsHeroProps) {
  return (
    <div className="calculator-results-stack">
      <div className="calculator-results-hero">
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="calculator-results-total-label">Footings total</p>
            <p className="calculator-results-total-value">
              {formatCurrency(result.footingsTotalUsd)}
            </p>
          </div>
          <span className="calculator-results-badge">
            {footingType} · {productCode}
          </span>
        </div>
        <div className="relative mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <CalculatorStatTile
            label="Parking spaces"
            value={result.footingDerived.parkingSpaces}
            accent
          />
          <CalculatorStatTile label="Columns" value={result.footingDerived.totalColumns} />
          <CalculatorStatTile label="Working days" value={result.workingDays} />
          {result.laborTotalUsd > 0 ? (
            <CalculatorStatTile
              label="Labor"
              value={formatCurrency(result.laborTotalUsd)}
            />
          ) : null}
          {result.equipmentTotalUsd > 0 ? (
            <CalculatorStatTile
              label="Equipment"
              value={formatCurrency(result.equipmentTotalUsd)}
            />
          ) : null}
        </div>
      </div>

      <AdminCard padding="md" variant="glass">
        <h3 className="text-sm font-semibold text-paper">Derived quantities</h3>
        <p className="mt-1 text-xs text-muted">
          Column count derived from parking spaces and structure type.
        </p>
        <div className="mt-4">
          <FootingDerivedQuantitiesTiles derived={result.footingDerived} />
        </div>
      </AdminCard>
    </div>
  );
}
