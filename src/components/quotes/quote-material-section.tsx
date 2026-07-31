import { formatWeightDisplay } from "@/components/admin/admin-field-types";
import { CalculatorLineItemsCard } from "@/components/calculator/calculator-line-items-card";
import { CalculatorResultTableScroll } from "@/components/calculator/calculator-result-table-scroll";
import {
  CalculatorTableColgroup,
  calculatorTableClassName,
} from "@/components/calculator/calculator-table-cols";
import { cn, formatCurrency } from "@/lib/utils";
import type { MaterialCalculationResult } from "@/server/pricing/material-calculator";

function formatCount(value: number) {
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}

function formatWeight(value: number) {
  return `${formatWeightDisplay(value)} lb`;
}

export function QuoteMaterialSection({
  material,
  totalUsd,
}: {
  material: MaterialCalculationResult;
  totalUsd?: unknown;
}) {
  const headerTotal = totalUsd
    ? formatCurrency(Number(totalUsd))
    : formatCurrency(material.materialTotalUsd);

  return (
    <CalculatorLineItemsCard
      title="Material Quote"
      description="qty × length × unit price — from admin BOM + price database"
      headerRight={
        <p className="text-lg font-bold tabular-nums text-paper">{headerTotal}</p>
      }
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
            {material.lineItems.map((item) => (
              <tr key={item.component}>
                <td>
                  <span className="font-medium text-paper">{item.component}</span>
                  {!item.priceFound ? (
                    <span className="ml-2 text-xs text-danger">no price</span>
                  ) : null}
                </td>
                <td className="col-numeric cell-numeric font-medium text-paper">
                  {formatCount(item.quantity)}
                </td>
                <td className="col-numeric cell-numeric text-muted">
                  {formatCount(item.lengthPerUnit)}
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
          {formatCurrency(material.materialSubtotalUsd)}
        </span>
      </div>

      <div className="border-t border-line px-5 py-4">
        <h4 className="text-sm font-semibold text-paper">Fabrication total</h4>
        <div className="mt-3 grid gap-2 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-muted">
              Fabrication costs ({(material.fabricationChargePercent * 100).toFixed(0)}% of materials
              total)
            </span>
            <span className="font-semibold tabular-nums text-paper">
              {formatCurrency(material.fabricationTotalUsd)}
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
            <span className="font-semibold text-paper">
              Final total material costs and fabrication
            </span>
            <span className="text-lg font-bold tabular-nums text-paper">
              {formatCurrency(material.materialTotalUsd)}
            </span>
          </div>
        </div>
      </div>
    </CalculatorLineItemsCard>
  );
}
