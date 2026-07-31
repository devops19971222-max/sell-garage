import { CalculatorLineItemsCard } from "@/components/calculator/calculator-line-items-card";
import { CalculatorResultTableScroll } from "@/components/calculator/calculator-result-table-scroll";
import { formatCurrency } from "@/lib/utils";
import type { LaborCalculationResult } from "@/server/pricing/labor-calculator";

export function QuoteLaborSection({
  labor,
  totalUsd,
}: {
  labor: LaborCalculationResult;
  totalUsd?: unknown;
}) {
  const headerTotal = totalUsd
    ? formatCurrency(Number(totalUsd))
    : formatCurrency(labor.totalLaborCost);

  return (
    <CalculatorLineItemsCard
      title="Labor Quote"
      description="BOM quantities drive labor hours, crew sizing, and role costs."
      headerRight={
        <p className="text-lg font-bold tabular-nums text-paper">{headerTotal}</p>
      }
    >
      <div className="border-b border-line">
        <div className="border-b border-line px-5 py-4">
          <h4 className="text-sm font-semibold text-paper">Hour breakdown</h4>
          <p className="mt-1 text-xs text-muted">
            Quantity × hours per unit from admin time estimates.
          </p>
        </div>
        <CalculatorResultTableScroll>
          <table className="admin-data-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Qty</th>
                <th className="col-numeric">Hrs/unit</th>
                <th className="col-numeric">Hours</th>
              </tr>
            </thead>
            <tbody>
              {labor.hourBreakdown.map((row) => (
                <tr key={row.label}>
                  <td>{row.label}</td>
                  <td className="text-muted">{row.quantity}</td>
                  <td className="col-numeric cell-numeric">{row.hoursPerUnit.toFixed(2)}</td>
                  <td className="col-numeric cell-numeric font-medium text-paper">
                    {row.hours.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CalculatorResultTableScroll>
      </div>

      <div>
        <div className="border-b border-line px-5 py-4">
          <h4 className="text-sm font-semibold text-paper">Cost by role</h4>
          <p className="mt-1 text-xs text-muted">
            Field workers, supervisor, and project manager.
          </p>
        </div>
        <CalculatorResultTableScroll>
          <table className="admin-data-table">
            <thead>
              <tr>
                <th>Role</th>
                <th>Qty</th>
                <th className="col-numeric">Rate</th>
                <th className="col-numeric">Total</th>
              </tr>
            </thead>
            <tbody>
              {labor.lineItems.map((item) => (
                <tr key={`${item.category}-${item.description}`}>
                  <td className="font-medium text-paper">{item.description}</td>
                  <td className="text-muted">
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
          </table>
        </CalculatorResultTableScroll>
      </div>

      <div className="calculator-line-items-footer">
        <span></span>
        <span className="calculator-line-items-footer-total">
          <span className="calculator-line-items-footer-label">Total labor cost: </span>
          {formatCurrency(labor.totalLaborCost)}
        </span>
      </div>
    </CalculatorLineItemsCard>
  );
}
