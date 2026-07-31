import { CalculatorLineItemsCard } from "@/components/calculator/calculator-line-items-card";
import { CalculatorResultTableScroll } from "@/components/calculator/calculator-result-table-scroll";
import {
  CalculatorTableColgroup,
  calculatorTableClassName,
} from "@/components/calculator/calculator-table-cols";
import { cn, formatCurrency } from "@/lib/utils";
import type { FootingCalculationResult } from "@/server/pricing/footing-calculator";

function formatCount(value: number) {
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}

function flattenEquipmentLineItems(
  sections: FootingCalculationResult["equipmentSections"],
) {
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

export function QuoteFootingsSection({
  footings,
  totalUsd,
}: {
  footings: FootingCalculationResult;
  totalUsd?: unknown;
}) {
  const headerTotal = totalUsd
    ? formatCurrency(Number(totalUsd))
    : formatCurrency(footings.footingsTotalUsd);

  const equipmentRows = flattenEquipmentLineItems(footings.equipmentSections);

  return (
    <CalculatorLineItemsCard
      title="Footings Quote"
      description="qty × length × unit price — from Footings BOM + price database"
      headerRight={
        <p className="text-lg font-bold tabular-nums text-paper">{headerTotal}</p>
      }
    >
      <div className="border-b border-line">
        <div className="border-b border-line px-5 py-4">
          <h4 className="text-sm font-semibold text-paper">Line items</h4>
        </div>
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
              {footings.lineItems.map((item, index) => (
                <tr key={`${item.component}-${item.materialKey}-${index}`}>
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
                    <span>Materials total</span>
                    <span className="text-lg font-bold">
                      {formatCurrency(footings.materialTotalUsd)}
                    </span>
                  </div>
                </td>
              </tr>
            </tfoot>
          </table>
        </CalculatorResultTableScroll>
      </div>

      {footings.laborLineItems.length > 0 ? (
        <div className="border-b border-line">
          <div className="border-b border-line px-5 py-4">
            <h4 className="text-sm font-semibold text-paper">Labor (footing)</h4>
            <p className="mt-1 text-xs text-muted">
              columns × hours per column × hourly rate — from Footings Labor + Labor rate list
            </p>
          </div>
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
                {footings.laborLineItems.map((item, index) => (
                  <tr key={`${item.component}-${item.materialKey}-${index}`}>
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
                        {formatCurrency(footings.laborTotalUsd)}
                      </span>
                    </div>
                  </td>
                </tr>
              </tfoot>
            </table>
          </CalculatorResultTableScroll>
        </div>
      ) : null}

      {equipmentRows.length > 0 ? (
        <div className="border-b border-line">
          <div className="border-b border-line px-5 py-4">
            <h4 className="text-sm font-semibold text-paper">Equipment (footing)</h4>
            <p className="mt-1 text-xs text-muted">
              equipment count × quantity × unit price — from Equipment rate list + fleet constants
            </p>
          </div>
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
                {equipmentRows.map((item, index) => (
                  <tr key={`${item.description}-${index}`}>
                    <td>
                      <span className="font-medium text-paper">{item.description}</span>
                      {!item.priceFound ? (
                        <span className="ml-2 text-xs text-danger">no price</span>
                      ) : null}
                    </td>
                    <td className="col-numeric cell-numeric font-medium text-paper">
                      {formatCount(item.unitCount)}
                    </td>
                    <td className="col-numeric cell-numeric font-medium text-paper">
                      {formatCount(item.quantity)}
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
                        {formatCurrency(footings.equipmentTotalUsd)}
                      </span>
                    </div>
                  </td>
                </tr>
              </tfoot>
            </table>
          </CalculatorResultTableScroll>
        </div>
      ) : null}

      <div className="calculator-line-items-footer">
        <span></span>
        <span className="calculator-line-items-footer-total">
          <span className="calculator-line-items-footer-label">Footings total: </span>
          {formatCurrency(footings.footingsTotalUsd)}
        </span>
      </div>
    </CalculatorLineItemsCard>
  );
}
