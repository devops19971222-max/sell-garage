"use client";

import { CalculatorEmptyState } from "@/components/calculator/calculator-empty-state";
import { CalculatorLineItemsCard } from "@/components/calculator/calculator-line-items-card";
import { CalculatorLoading } from "@/components/calculator/calculator-loading";
import { CalculatorPageHeader } from "@/components/calculator/calculator-page-header";
import { CalculatorStatTile } from "@/components/calculator/calculator-stat-tile";
import { CalculatorSubmitForm } from "@/components/calculator/calculator-submit-form";
import {
  CalculatorTableColgroup,
  calculatorTableClassName,
} from "@/components/calculator/calculator-table-cols";
import { CalculatorWorkspace } from "@/components/calculator/calculator-workspace";
import { FootingDerivedQuantitiesTiles } from "@/components/footings/footing-derived-quantities-tiles";
import {
  FootingProjectFields,
  type FootingProjectForm,
} from "@/components/calculator/footing-project-fields";
import { AdminCard } from "@/components/admin/admin-card";
import { CalculatorResultTableScroll } from "@/components/calculator/calculator-result-table-scroll";
import { formatCalculatorCount } from "@/lib/calculator-format";
import { cn, formatCurrency } from "@/lib/utils";
import { useCalculatorRequest } from "@/hooks/use-calculator-request";
import { useProjectContextForm } from "@/hooks/use-project-context-form";
import { useMemo } from "react";

type FootingEquipmentSection = {
  equipmentProduct: string;
  category: string;
  totalHours: number;
  billableDays: number;
  unitCount: number;
  totalCostUsd: number;
  lineItems: Array<{
    description: string;
    quantity: number;
    unit: string;
    unitPrice: number;
    lineTotal: number;
  }>;
};

type FootingResult = {
  footingDerived: {
    parkingSpaces: number;
    totalColumns: number;
    anchorBolts: number;
    footingPlates: number;
    helixColumns: number;
  };
  lineItems: Array<{
    component: string;
    materialKey: string;
    quantity: number;
    lengthPerUnit: number;
    unit: string;
    unitPrice: number;
    lineTotal: number;
    priceFound: boolean;
  }>;
  laborLineItems: Array<{
    component: string;
    materialKey: string;
    quantity: number;
    lengthPerUnit: number;
    unit: string;
    unitPrice: number;
    lineTotal: number;
    priceFound: boolean;
  }>;
  equipmentSections: FootingEquipmentSection[];
  materialTotalUsd: number;
  laborTotalUsd: number;
  equipmentTotalUsd: number;
  workingDays: number;
  footingsTotalUsd: number;
};

function flattenEquipmentLineItems(sections: FootingEquipmentSection[]) {
  return sections.flatMap((section) =>
    section.lineItems.map((item) => ({
      description: item.description,
      unitCount: section.unitCount,
      quantity: item.quantity,
      unit: item.unit,
      unitPrice: item.unitPrice,
      lineTotal: item.lineTotal,
      priceFound: item.unitPrice > 0,
    })),
  );
}

export function FootingCalculator() {
  const { loading, error, result, submit } = useCalculatorRequest<FootingResult>();
  const [form, setForm] = useProjectContextForm<FootingProjectForm>({
    parkingSpaces: 10,
    productCode: "Carson",
    structureType: "Full-cantilever",
    footingType: "Inserted",
  });

  const materialLineItems = result?.lineItems ?? [];
  const laborLineItems = result?.laborLineItems ?? [];
  const equipmentLineItems = useMemo(
    () => (result ? flattenEquipmentLineItems(result.equipmentSections) : []),
    [result],
  );

  async function calculate(event: React.FormEvent) {
    event.preventDefault();
    await submit("/api/backoffice/calculate/footings", form);
  }

  return (
    <div className="calculator-page-stack">
      <CalculatorPageHeader
        eyebrow="Cost module"
        icon="⚓"
        title="Footings calculator"
        description="Enter parking spaces, model, structure, and footing type — quantities and prices come from the Footings BOM."
        badge={<span className="calculator-results-badge">Standalone</span>}
      />

      <CalculatorWorkspace
        sidebar={
          <CalculatorSubmitForm
            loading={loading}
            error={error}
            submitLabel="Calculate footings"
            onSubmit={calculate}
          >
            <FootingProjectFields form={form} onChange={setForm} />
          </CalculatorSubmitForm>
        }
      >
        {loading && !result ? (
          <CalculatorLoading label="Running footings calculation…" />
        ) : result ? (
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
                  {form.footingType} · {form.productCode}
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
        ) : (
          <CalculatorEmptyState
            icon="⚓"
            description="Enter project details and footing type to price concrete, rebar, helix piles, and related items."
            steps={[
              "Set parking spaces and carport model",
              "Choose structure and footing type",
              "Run calculate for line-item footings total",
            ]}
          />
        )}
      </CalculatorWorkspace>

      {result ? (
        <CalculatorLineItemsCard
          title="Line items"
          description="qty × length × unit price — from Footings BOM + price database"
        >
          <CalculatorResultTableScroll>
          <table className={calculatorTableClassName}>
            <CalculatorTableColgroup variant="footings" />
            <thead>
              <tr>
                <th>Component</th>
                <th className="col-numeric">Qty</th>
                <th className="col-numeric">Length</th>
                <th>Unit</th>
                <th className="col-numeric">Rate</th>
                <th className="col-numeric">Total</th>
              </tr>
            </thead>
            <tbody>
              {materialLineItems.map((item, index) => (
                <tr key={`${item.component}-${item.materialKey}-${index}`}>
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
            <tfoot>
              <tr>
                <td colSpan={6} className="text-right font-semibold text-paper">
                  <div className="flex justify-end items-center gap-4 font-semibold text-paper">
                    <span>Materials total</span>
                    <span className="text-lg font-bold">
                      {formatCurrency(result.materialTotalUsd)}
                    </span>
                  </div>
                </td>
              </tr>
            </tfoot>
          </table>
          </CalculatorResultTableScroll>
        </CalculatorLineItemsCard>
      ) : null}

      {result && result.laborLineItems.length > 0 ? (
        <CalculatorLineItemsCard
          title="Labor (footing)"
          description="columns × hours per column × hourly rate — from Footings Labor + Labor rate list"
        >
          <CalculatorResultTableScroll>
          <table className={calculatorTableClassName}>
            <CalculatorTableColgroup variant="footings" />
            <thead>
              <tr>
                <th>Role</th>
                <th className="col-numeric">Columns</th>
                <th className="col-numeric">Hours / column</th>
                <th>Unit</th>
                <th className="col-numeric">Hourly rate</th>
                <th className="col-numeric">Line total</th>
              </tr>
            </thead>
            <tbody>
              {laborLineItems.map((item, index) => (
                <tr key={`${item.component}-${item.materialKey}-${index}`}>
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
            <tfoot>
              <tr>
                <td colSpan={6} className="text-right font-semibold text-paper">
                  <div className="flex items-center justify-end gap-4 font-semibold text-paper">
                    <span>Labor total</span>
                    <span className="text-lg font-bold">
                      {formatCurrency(result.laborTotalUsd)}
                    </span>
                  </div>
                </td>
              </tr>
            </tfoot>
          </table>
          </CalculatorResultTableScroll>
        </CalculatorLineItemsCard>
      ) : null}

      {result && result.equipmentSections.length > 0 ? (
        <CalculatorLineItemsCard
          title="Equipment (footing)"
          description="equipment count × quantity × unit price — from Equipment rate list + fleet constants"
        >
          <CalculatorResultTableScroll>
          <table className={calculatorTableClassName}>
            <CalculatorTableColgroup variant="footing-equipment" />
            <thead>
              <tr>
                <th>Equipment Product</th>
                <th className="col-numeric">Equipment count</th>
                <th className="col-numeric">Quantity</th>
                <th>Billing unit</th>
                <th className="col-numeric">Unit price</th>
                <th className="col-numeric">Equipment total Price</th>
              </tr>
            </thead>
            <tbody>
              {equipmentLineItems.map((item, index) => (
                <tr key={`${item.description}-${index}`}>
                  <td>
                    <span className="font-medium text-paper">{item.description}</span>
                    {!item.priceFound ? (
                      <span className="ml-2 text-xs text-danger">no price</span>
                    ) : null}
                  </td>
                  <td className="col-numeric cell-numeric font-medium text-paper">
                    {formatCalculatorCount(item.unitCount)}
                  </td>
                  <td className="col-numeric cell-numeric font-medium text-paper">
                    {formatCalculatorCount(item.quantity)}
                  </td>
                  <td className="text-muted">{item.unit}</td>
                  <td className="col-numeric cell-numeric">{formatCurrency(item.unitPrice)}</td>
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
            <tfoot>
              <tr>
                <td colSpan={6} className="text-right font-semibold text-paper">
                  <div className="flex items-center justify-end gap-4 font-semibold text-paper">
                    <span>Equipment total</span>
                    <span className="text-lg font-bold">
                      {formatCurrency(result.equipmentTotalUsd)}
                    </span>
                  </div>
                </td>
              </tr>
            </tfoot>
          </table>
          </CalculatorResultTableScroll>
        </CalculatorLineItemsCard>
      ) : null}
    </div>
  );
}
