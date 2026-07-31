"use client";

import { AdminCard } from "@/components/admin/admin-card";
import { CalculatorEmptyState } from "@/components/calculator/calculator-empty-state";
import { CalculatorLineItemsCard } from "@/components/calculator/calculator-line-items-card";
import { CalculatorLoading } from "@/components/calculator/calculator-loading";
import { CalculatorPageHeader } from "@/components/calculator/calculator-page-header";
import { CalculatorProjectFields } from "@/components/calculator/calculator-project-fields";
import { CalculatorResultTableScroll } from "@/components/calculator/calculator-result-table-scroll";
import { CalculatorStatTile } from "@/components/calculator/calculator-stat-tile";
import { CalculatorSubmitForm } from "@/components/calculator/calculator-submit-form";
import {
  CalculatorTableColgroup,
  calculatorTableClassName,
} from "@/components/calculator/calculator-table-cols";
import { CalculatorWorkspace } from "@/components/calculator/calculator-workspace";
import { DerivedQuantitiesTiles } from "@/components/calculator/derived-quantities-tiles";
import { formatWeightDisplay } from "@/components/admin/admin-field-types";
import { formatCalculatorCount } from "@/lib/calculator-format";
import { cn, formatCurrency } from "@/lib/utils";
import { useCalculatorRequest } from "@/hooks/use-calculator-request";
import { useProjectContextForm } from "@/hooks/use-project-context-form";

type MaterialResult = {
  derived: {
    parkingSpaces: number;
    productCode: string;
    structureType: string;
    totalColumns: number;
    totalBeams: number;
    totalPurlins: number;
    totalSPurlins: number;
    totalBoltingPlates: number;
  };
  lineItems: Array<{
    component: string;
    materialKey: string;
    quantity: number;
    lengthPerUnit: number;
    unit: string;
    unitPrice: number;
    weightLf: number;
    lineWeightLb: number;
    lineTotal: number;
    priceFound: boolean;
  }>;
  materialSubtotalUsd: number;
  fabricationChargePercent: number;
  fabricationTotalUsd: number;
  materialTotalUsd: number;
  materialTotalWeightLb: number;
};

function formatWeight(value: number) {
  return `${formatWeightDisplay(value)} lb`;
}

export function MaterialCalculator() {
  const { loading, error, result, submit } = useCalculatorRequest<MaterialResult>();
  const [form, setForm] = useProjectContextForm({
    parkingSpaces: 8,
    productCode: "Carson",
    structureType: "T-span",
  });

  const lineItems = result?.lineItems ?? [];

  async function calculate(event: React.FormEvent) {
    event.preventDefault();
    await submit("/api/backoffice/calculate/material", form);
  }

  return (
    <div className="calculator-page-stack">
      <CalculatorPageHeader
        eyebrow="Cost module"
        icon="$"
        title="Material calculator"
        description="Enter parking spaces, model, and type — BOM quantities are derived automatically, then priced from the admin recipe."
        badge={<span className="calculator-results-badge">Standalone</span>}
      />

      <CalculatorWorkspace
        sidebar={
          <CalculatorSubmitForm
            loading={loading}
            error={error}
            submitLabel="Calculate material"
            onSubmit={calculate}
          >
            <CalculatorProjectFields form={form} onChange={setForm} />
          </CalculatorSubmitForm>
        }
      >
        {loading && !result ? (
          <CalculatorLoading label="Running BOM calculation…" />
        ) : result ? (
          <div className="calculator-results-stack">
            <div className="calculator-results-hero">
              <div className="relative flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="calculator-results-total-label">Material total</p>
                  <p className="calculator-results-total-value">
                    {formatCurrency(result.materialTotalUsd)}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    Includes {(result.fabricationChargePercent * 100).toFixed(0)}% fabrication
                  </p>
                </div>
                <span className="calculator-results-badge">
                  {result.derived.productCode} · {result.derived.structureType}
                </span>
              </div>
              <div className="relative mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                <CalculatorStatTile
                  label="Parking spaces"
                  value={result.derived.parkingSpaces}
                  accent
                />
                <CalculatorStatTile
                  label="Total weight"
                  value={formatWeight(result.materialTotalWeightLb)}
                />
                <CalculatorStatTile label="Columns" value={result.derived.totalColumns} />
                <CalculatorStatTile label="BOM lines" value={result.lineItems.length} />
                <CalculatorStatTile
                  label="Priced lines"
                  value={result.lineItems.filter((item) => item.priceFound).length}
                />
              </div>
            </div>

            <AdminCard padding="md" variant="glass">
              <h3 className="text-sm font-semibold text-paper">Derived BOM quantities</h3>
              <p className="mt-1 text-xs text-muted">
                Calculated from parking spaces and structure type before applying the BOM recipe.
              </p>
              <div className="mt-4">
                <DerivedQuantitiesTiles derived={result.derived} />
              </div>
            </AdminCard>
          </div>
        ) : (
          <CalculatorEmptyState
            icon="$"
            description="Enter parking spaces, model, and type to derive BOM counts and material pricing."
            steps={[
              "Set number of parking spaces",
              "Choose carport model and structure type",
              "Run calculate to derive columns, beams, purlins, and line totals",
            ]}
          />
        )}
      </CalculatorWorkspace>

      {result ? (
        <CalculatorLineItemsCard
          title="Line items"
          description="qty × length × unit price — from admin BOM + price database"
        >
          <CalculatorResultTableScroll>
          <table className={calculatorTableClassName}>
            <CalculatorTableColgroup variant="material" />
            <thead>
              <tr>
                <th>Component</th>
                <th className="col-numeric">Qty</th>
                <th className="col-numeric">Length</th>
                <th>Unit</th>
                <th className="col-numeric">Rate</th>
                <th className="col-numeric">Weight</th>
                <th className="col-numeric">Total</th>
              </tr>
            </thead>
            <tbody>
              {lineItems.map((item) => (
                <tr key={item.component}>
                  <td>
                    <span className="font-medium text-paper">{item.component}</span>
                    {!item.priceFound ? (
                      <span className="ml-2 text-xs text-danger">no price</span>
                    ) : null}
                  </td>
                  <td className="col-numeric cell-numeric font-medium text-paper">
                    {formatCalculatorCount(item.quantity)}
                  </td>
                  <td className="col-numeric cell-numeric text-muted">
                    {formatCalculatorCount(item.lengthPerUnit)}
                  </td>
                  <td className="text-muted">{item.unit}</td>
                  <td className="col-numeric cell-numeric">{formatCurrency(item.unitPrice)}</td>
                  <td className="col-numeric cell-numeric text-muted">
                    {item.lineWeightLb > 0 ? formatWeight(item.lineWeightLb) : "—"}
                  </td>
                  <td
                    className={cn(
                      "col-numeric cell-numeric font-semibold",
                      item.priceFound ? "text-paper" : "text-muted",
                    )}
                  >
                    {formatCurrency(item.lineTotal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </CalculatorResultTableScroll>

          <div className="calculator-line-items-footer">
            <span></span>
            <span className="calculator-line-items-footer-total">
              <span className="calculator-line-items-footer-label">Materials total: </span>
              {formatCurrency(result.materialSubtotalUsd)}
            </span>
          </div>

          <div className="border-t border-line px-5 py-4">
            <h4 className="text-sm font-semibold text-paper">Fabrication total</h4>
            <div className="mt-3 grid gap-2 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-muted">
                  Fabrication costs ({(result.fabricationChargePercent * 100).toFixed(0)}% of
                  materials total)
                </span>
                <span className="font-semibold tabular-nums text-paper">
                  {formatCurrency(result.fabricationTotalUsd)}
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
                <span className="font-semibold text-paper">
                  Final total material costs and fabrication
                </span>
                <span className="text-lg font-bold tabular-nums text-paper">
                  {formatCurrency(result.materialTotalUsd)}
                </span>
              </div>
            </div>
          </div>
        </CalculatorLineItemsCard>
      ) : null}
    </div>
  );
}
