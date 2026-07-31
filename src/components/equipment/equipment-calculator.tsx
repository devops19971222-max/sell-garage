"use client";

import { AdminCard } from "@/components/admin/admin-card";
import { CalculatorEmptyState } from "@/components/calculator/calculator-empty-state";
import { CalculatorLineItemsCard } from "@/components/calculator/calculator-line-items-card";
import { CalculatorLoading } from "@/components/calculator/calculator-loading";
import { CalculatorPageHeader } from "@/components/calculator/calculator-page-header";
import { CalculatorProjectFields } from "@/components/calculator/calculator-project-fields";
import { CalculatorResultTableScroll } from "@/components/calculator/calculator-result-table-scroll";
import { CalculatorSubmitForm } from "@/components/calculator/calculator-submit-form";
import { DerivedQuantitiesTiles } from "@/components/calculator/derived-quantities-tiles";
import { CalculatorStatTile } from "@/components/calculator/calculator-stat-tile";
import {
  CalculatorTableColgroup,
  calculatorTableClassName,
} from "@/components/calculator/calculator-table-cols";
import { CalculatorWorkspace } from "@/components/calculator/calculator-workspace";
import { formatCalculatorCount } from "@/lib/calculator-format";
import { formatCurrency } from "@/lib/utils";
import { useCalculatorRequest } from "@/hooks/use-calculator-request";
import { useProjectContextForm } from "@/hooks/use-project-context-form";

type EquipmentSection = {
  equipmentProduct: string;
  category: string;
  totalHours: number;
  daysNeeded: number;
  billableDays: number;
  workingHoursPerDay: number;
  unitCount: number;
  rentalCostUsd: number;
  transportCostUsd: number;
  totalCostUsd: number;
  lineItems: Array<{
    description: string;
    quantity: number;
    unit: string;
    unitPrice: number;
    lineTotal: number;
  }>;
};

type EquipmentResult = {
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
  maxDaysPerJob: number;
  hourBreakdown: Array<{
    itemKey: string;
    label: string;
    quantity: number;
    hoursPerUnit: number;
    hours: number;
    equipmentProduct: string;
  }>;
  sections: EquipmentSection[];
  totalEquipmentCost: number;
  lineItems: Array<{
    category: string;
    description: string;
    quantity: number;
    unit: string;
    unitPrice: number;
    lineTotal: number;
  }>;
};

function SectionCard({ section }: { section: EquipmentSection }) {
  return (
    <CalculatorLineItemsCard
      title={section.category}
      description={`${section.totalHours.toFixed(2)} hrs · ${section.unitCount} unit${section.unitCount === 1 ? "" : "s"} × ${section.billableDays} day${section.billableDays === 1 ? "" : "s"}`}
      headerRight={
        <p className="text-lg font-semibold tabular-nums text-paper">
          {formatCurrency(section.totalCostUsd)}
        </p>
      }
    >
      <CalculatorResultTableScroll>
        <table className={calculatorTableClassName}>
          <CalculatorTableColgroup variant="equipment-section" />
          <thead>
            <tr>
              <th>Item</th>
              <th className="col-numeric">Qty</th>
              <th>Unit</th>
              <th className="col-numeric">Rate</th>
              <th className="col-numeric">Total</th>
            </tr>
          </thead>
          <tbody>
            {section.lineItems.map((item) => (
              <tr key={item.description}>
                <td className="font-medium text-paper">{item.description}</td>
                <td className="col-numeric cell-numeric font-medium text-paper">
                  {formatCalculatorCount(item.quantity)}
                </td>
                <td className="text-muted">{item.unit}</td>
                <td className="col-numeric cell-numeric">{formatCurrency(item.unitPrice)}</td>
                <td className="col-numeric cell-numeric font-semibold text-paper">
                  {formatCurrency(item.lineTotal)}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={5} className="text-right font-semibold text-paper">
                <div className="flex items-center justify-end gap-4 font-semibold text-paper">
                  <span>Section total</span>
                  <span className="text-lg font-bold">{formatCurrency(section.totalCostUsd)}</span>
                </div>
              </td>
            </tr>
          </tfoot>
        </table>
      </CalculatorResultTableScroll>
    </CalculatorLineItemsCard>
  );
}

export function EquipmentCalculator() {
  const { loading, error, result, submit } = useCalculatorRequest<EquipmentResult>();
  const [form, setForm] = useProjectContextForm({
    parkingSpaces: 10,
    productCode: "Carson",
    structureType: "T-span",
  });

  const hourBreakdown = result?.hourBreakdown ?? [];

  async function calculate(event: React.FormEvent) {
    event.preventDefault();
    await submit("/api/backoffice/calculate/equipment", {
      parkingSpaces: form.parkingSpaces,
      productCode: form.productCode,
      structureType: form.structureType,
    });
  }

  const totalUnits = result?.sections.reduce((sum, section) => sum + section.unitCount, 0) ?? 0;

  return (
    <div className="calculator-page-stack">
      <CalculatorPageHeader
        eyebrow="Rental module"
        icon="⛟"
        title="Equipment calculator"
        description="Enter parking spaces, model, and type — BOM quantities drive equipment hours and rental costs."
        badge={<span className="calculator-results-badge">Standalone</span>}
      />

      <CalculatorWorkspace
        sidebar={
          <CalculatorSubmitForm
            loading={loading}
            error={error}
            submitLabel="Calculate equipment"
            onSubmit={calculate}
          >
            <CalculatorProjectFields form={form} onChange={setForm} />
          </CalculatorSubmitForm>
        }
      >
        {loading && !result ? (
          <CalculatorLoading label="Calculating equipment…" />
        ) : !result ? (
          <CalculatorEmptyState
            icon="⛟"
            description="Enter parking spaces, model, and type to derive equipment hours and rental pricing."
            steps={[
              "Set number of parking spaces",
              "Choose carport model and structure type",
              "Run calculate to derive hours and rental totals",
            ]}
          />
        ) : (
          <div className="calculator-results-stack">
            <div className="calculator-results-hero">
              <div className="relative flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="calculator-results-total-label">Total equipment cost</p>
                  <p className="calculator-results-total-value">
                    {formatCurrency(result.totalEquipmentCost)}
                  </p>
                </div>
                <span className="calculator-results-badge">
                  Max {result.maxDaysPerJob} days per job
                </span>
              </div>
              {result.sections.length > 0 ? (
                <div className="relative mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {result.sections.map((section) => (
                    <CalculatorStatTile
                      key={section.equipmentProduct}
                      label={section.category}
                      value={formatCurrency(section.totalCostUsd)}
                    />
                  ))}
                  <CalculatorStatTile label="Total units" value={String(totalUnits)} accent />
                </div>
              ) : (
                <p className="relative mt-5 text-sm text-muted">
                  No equipment sections matched the current recipe and rates. Check admin timing
                  estimates and product rates for this model and type.
                </p>
              )}
            </div>

            <AdminCard padding="md" variant="glass">
              <h3 className="text-sm font-semibold text-paper">Derived BOM quantities</h3>
              <p className="mt-1 text-xs text-muted">
                From parking spaces — used as equipment timing inputs.
              </p>
              <div className="mt-4">
                <DerivedQuantitiesTiles derived={result.derived} />
              </div>
            </AdminCard>
          </div>
        )}
      </CalculatorWorkspace>

      {result ? (
        <>
          <CalculatorLineItemsCard
            title="Hour breakdown"
            description="Quantity × hours per unit from admin timing estimates."
          >
            <CalculatorResultTableScroll>
              <table className={calculatorTableClassName}>
                <CalculatorTableColgroup variant="equipment-hours" />
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Equipment</th>
                    <th className="col-numeric">Qty</th>
                    <th className="col-numeric">Hrs/unit</th>
                    <th className="col-numeric">Hours</th>
                  </tr>
                </thead>
                <tbody>
                  {hourBreakdown.length > 0 ? (
                    hourBreakdown.map((row) => (
                      <tr key={row.itemKey}>
                        <td className="font-medium text-paper">{row.label}</td>
                        <td className="text-muted">{row.equipmentProduct}</td>
                        <td className="col-numeric cell-numeric text-muted">
                          {formatCalculatorCount(row.quantity)}
                        </td>
                        <td className="col-numeric cell-numeric">{row.hoursPerUnit.toFixed(2)}</td>
                        <td className="col-numeric cell-numeric font-medium text-paper">
                          {row.hours.toFixed(2)}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-sm text-muted">
                        No timing estimates for this product and structure type.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </CalculatorResultTableScroll>
          </CalculatorLineItemsCard>

          {result.sections.map((section) => (
            <SectionCard key={section.equipmentProduct} section={section} />
          ))}
        </>
      ) : null}
    </div>
  );
}
