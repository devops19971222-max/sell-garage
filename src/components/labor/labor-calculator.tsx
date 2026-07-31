"use client";

import { AdminCard } from "@/components/admin/admin-card";
import { CalculatorEmptyState } from "@/components/calculator/calculator-empty-state";
import { CalculatorLineItemsCard } from "@/components/calculator/calculator-line-items-card";
import { CalculatorLoading } from "@/components/calculator/calculator-loading";
import { CalculatorPageHeader } from "@/components/calculator/calculator-page-header";
import { CalculatorProjectFields } from "@/components/calculator/calculator-project-fields";
import { CalculatorResultTableScroll } from "@/components/calculator/calculator-result-table-scroll";
import { CalculatorSectionTitle } from "@/components/calculator/calculator-section-title";
import { CalculatorSubmitForm } from "@/components/calculator/calculator-submit-form";
import {
  CalculatorTableColgroup,
  calculatorTableClassName,
} from "@/components/calculator/calculator-table-cols";
import { DerivedQuantitiesTiles } from "@/components/calculator/derived-quantities-tiles";
import { CalculatorStatTile } from "@/components/calculator/calculator-stat-tile";
import { CalculatorWorkspace } from "@/components/calculator/calculator-workspace";
import { cn, formatCurrency } from "@/lib/utils";
import { useCalculatorRequest } from "@/hooks/use-calculator-request";
import { useProjectContextForm } from "@/hooks/use-project-context-form";

type LaborResult = {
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
  hourBreakdown: Array<{ label: string; quantity: number; hoursPerUnit: number; hours: number }>;
  totalHours: number;
  workingHoursPerDay: number;
  laborDaysPerWorker: number;
  hoursPerWorker: number;
  numberOfWorkers: number;
  totalWorkingDays: number;
  fieldWorkerRatePerHour: number;
  fieldWorkerTotal: number;
  supervisorRatePerHour: number;
  supervisorHoursPerJob: number;
  supervisorTotal: number;
  pmRatePerHour: number;
  pmHoursPerJob: number;
  pmTotal: number;
  totalLaborCost: number;
  lineItems: Array<{
    category: string;
    description: string;
    quantity: number;
    quantityDisplay?: string;
    unit: string;
    unitPrice: number;
    rateSuffix?: string;
    lineTotal: number;
  }>;
};

type LaborForm = {
  parkingSpaces: number;
  productCode: string;
  structureType: string;
  prevailingWage: boolean;
  perDiem: boolean;
};

function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-start gap-3 rounded-lg border border-line bg-surface-raised/60 p-3 text-left transition hover:border-line-strong"
    >
      <span
        className={cn(
          "relative mt-0.5 h-5 w-9 shrink-0 rounded-full transition-colors",
          checked ? "bg-accent" : "bg-line-strong",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform",
            checked && "translate-x-4",
          )}
        />
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-medium text-paper">{label}</span>
        {description ? (
          <span className="mt-0.5 block text-xs text-muted">{description}</span>
        ) : null}
      </span>
    </button>
  );
}

export function LaborCalculator() {
  const { loading, error, result, submit } = useCalculatorRequest<LaborResult>();
  const [form, setForm] = useProjectContextForm<LaborForm>({
    parkingSpaces: 10,
    productCode: "Carson",
    structureType: "T-span",
    prevailingWage: false,
    perDiem: false,
  });

  const hourBreakdown = result?.hourBreakdown ?? [];
  const costByRole = result?.lineItems ?? [];

  async function calculate(event: React.FormEvent) {
    event.preventDefault();
    await submit("/api/backoffice/calculate/labor", form);
  }

  return (
    <div className="calculator-page-stack">
      <CalculatorPageHeader
        eyebrow="Crew module"
        icon="∑"
        title="Labor calculator"
        description="Enter parking spaces, model, and type — BOM quantities drive labor hours and crew costs."
        badge={<span className="calculator-results-badge">Standalone</span>}
      />

      <CalculatorWorkspace
        sidebar={
          <CalculatorSubmitForm
            loading={loading}
            error={error}
            submitLabel="Calculate labor"
            onSubmit={calculate}
          >
            <CalculatorProjectFields
              form={form}
              onChange={(next) => setForm((current) => ({ ...current, ...next }))}
            />

            <section className="grid gap-3">
              <CalculatorSectionTitle
                title="Adders"
                description="Optional hourly rate adjustments."
              />
              <Toggle
                checked={form.prevailingWage}
                onChange={(prevailingWage) => setForm((c) => ({ ...c, prevailingWage }))}
                label="Prevailing wage"
                description="Adds prevailing wage rate to field workers and supervisors."
              />
              <Toggle
                checked={form.perDiem}
                onChange={(perDiem) => setForm((c) => ({ ...c, perDiem }))}
                label="Per diem"
                description="Adds a per-day, per-worker allowance line (not included in hourly field rates)."
              />
            </section>
          </CalculatorSubmitForm>
        }
      >
        {loading && !result ? (
          <CalculatorLoading label="Calculating labor…" />
        ) : !result ? (
          <CalculatorEmptyState
            icon="∑"
            description="Enter parking spaces, model, and type — BOM quantities drive labor hours and crew costs."
            steps={[
              "Set number of parking spaces",
              "Choose carport model and structure type",
              "Toggle prevailing wage or per diem if needed",
              "Run calculate to load hours and role costs",
            ]}
          />
        ) : (
          <div className="calculator-results-stack">
            <div className="calculator-results-hero">
              <div className="relative flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="calculator-results-total-label">Total labor cost</p>
                  <p className="calculator-results-total-value">
                    {formatCurrency(result.totalLaborCost)}
                  </p>
                </div>
                <span className="calculator-results-badge">
                  {result.numberOfWorkers} workers · {result.totalWorkingDays} days
                </span>
              </div>
              <div className="relative mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <CalculatorStatTile label="Total hours" value={result.totalHours} />
                <CalculatorStatTile label="Number of Workers" value={result.numberOfWorkers} />
                <CalculatorStatTile label="Number of Working days" value={result.totalWorkingDays} />
                <CalculatorStatTile
                  label="Hours per Worker"
                  value={result.hoursPerWorker}
                  accent
                />
              </div>
            </div>

            <AdminCard padding="md" variant="glass">
              <h3 className="text-sm font-semibold text-paper">Derived BOM quantities</h3>
              <p className="mt-1 text-xs text-muted">
                From parking spaces — used as labor hour inputs.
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
            description="Quantity × hours per unit from admin time estimates."
          >
            <CalculatorResultTableScroll>
              <table className={calculatorTableClassName}>
                <CalculatorTableColgroup variant="labor-hours" />
                <thead>
                  <tr>
                    <th>Item</th>
                    <th className="col-numeric">Qty</th>
                    <th className="col-numeric">Hrs/unit</th>
                    <th className="col-numeric">Hours</th>
                  </tr>
                </thead>
                <tbody>
                  {hourBreakdown.map((row) => (
                    <tr key={row.label}>
                      <td className="font-medium text-paper">{row.label}</td>
                      <td className="col-numeric cell-numeric text-muted">{row.quantity}</td>
                      <td className="col-numeric cell-numeric">{row.hoursPerUnit.toFixed(2)}</td>
                      <td className="col-numeric cell-numeric font-medium text-paper">
                        {row.hours.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={4} className="text-right font-semibold text-paper">
                      <div className="flex items-center justify-end gap-4 font-semibold text-paper">
                        <span>Total hours</span>
                        <span className="text-lg font-bold">{result.totalHours.toFixed(2)}</span>
                      </div>
                    </td>
                  </tr>
                </tfoot>
              </table>
            </CalculatorResultTableScroll>
          </CalculatorLineItemsCard>

          <CalculatorLineItemsCard
            title="Cost by role"
            description="Field workers, supervisor, and project manager."
          >
            <CalculatorResultTableScroll>
              <table className={calculatorTableClassName}>
                <CalculatorTableColgroup variant="labor-role" />
                <thead>
                  <tr>
                    <th>Role</th>
                    <th className="col-numeric">Qty</th>
                    <th className="col-numeric">Rate</th>
                    <th className="col-numeric">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {costByRole.map((item) => (
                    <tr key={`${item.category}-${item.description}`}>
                      <td className="font-medium text-paper">{item.description}</td>
                      <td className="col-numeric cell-numeric text-muted">
                        {item.quantityDisplay ?? `${item.quantity.toFixed(2)} ${item.unit}`}
                      </td>
                      <td className="col-numeric cell-numeric">
                        {formatCurrency(item.unitPrice)}
                        {item.rateSuffix ?? "/hr"}
                      </td>
                      <td className="col-numeric cell-numeric font-semibold text-paper">
                        {formatCurrency(item.lineTotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={4} className="text-right font-semibold text-paper">
                      <div className="flex items-center justify-end gap-4 font-semibold text-paper">
                        <span>Total labor cost</span>
                        <span className="text-lg font-bold">
                          {formatCurrency(result.totalLaborCost)}
                        </span>
                      </div>
                    </td>
                  </tr>
                </tfoot>
              </table>
            </CalculatorResultTableScroll>
          </CalculatorLineItemsCard>
        </>
      ) : null}
    </div>
  );
}
