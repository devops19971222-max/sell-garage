"use client";

import { CalculatorLineItemsCard } from "@/components/calculator/calculator-line-items-card";
import {
  CalculatorTableColgroup,
  calculatorTableClassName,
} from "@/components/calculator/calculator-table-cols";
import { CalculatorResultTableScroll } from "@/components/calculator/calculator-result-table-scroll";
import {
  formatCount,
  type FootingResult,
} from "@/components/footings/footing-calculator-types";
import { cn, formatCurrency } from "@/lib/utils";

type EquipmentLineItem = {
  description: string;
  unitCount: number;
  quantity: number;
  unit: string;
  unitPrice: number;
  lineTotal: number;
  priceFound: boolean;
};

type FootingCalculatorLineItemPanelsProps = {
  result: FootingResult;
  materialLineItems: FootingResult["lineItems"];
  laborLineItems: FootingResult["laborLineItems"];
  equipmentLineItems: EquipmentLineItem[];
};

export function FootingCalculatorLineItemPanels({
  result,
  materialLineItems,
  laborLineItems,
  equipmentLineItems,
}: FootingCalculatorLineItemPanelsProps) {
  return (
    <>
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

      {result.laborLineItems.length > 0 ? (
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

      {result.equipmentSections.length > 0 ? (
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
    </>
  );
}
