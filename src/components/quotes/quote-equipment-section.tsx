import { CalculatorLineItemsCard } from "@/components/calculator/calculator-line-items-card";
import { CalculatorResultTableScroll } from "@/components/calculator/calculator-result-table-scroll";
import {
  CalculatorTableColgroup,
  calculatorTableClassName,
} from "@/components/calculator/calculator-table-cols";
import { formatCurrency } from "@/lib/utils";
import type { EquipmentCalculationResult } from "@/server/pricing/equipment-calculator";

function formatCount(value: number) {
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}

function EquipmentSectionTable({
  section,
}: {
  section: EquipmentCalculationResult["sections"][number];
}) {
  return (
    <div className="border-b border-line">
      <div className="border-b border-line px-5 py-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h4 className="text-sm font-semibold text-paper">{section.category}</h4>
            <p className="mt-1 text-xs text-muted">
              {section.totalHours.toFixed(2)} hrs · {section.unitCount} unit
              {section.unitCount === 1 ? "" : "s"} × {section.billableDays} day
              {section.billableDays === 1 ? "" : "s"}
            </p>
          </div>
          <p className="text-lg font-semibold tabular-nums text-paper">
            {formatCurrency(section.totalCostUsd)}
          </p>
        </div>
      </div>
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
                  {formatCount(item.quantity)}
                </td>
                <td className="text-muted">{item.unit}</td>
                <td className="col-numeric cell-numeric">{formatCurrency(item.unitPrice)}</td>
                <td className="col-numeric cell-numeric font-semibold text-paper">
                  {formatCurrency(item.lineTotal)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </CalculatorResultTableScroll>
    </div>
  );
}

export function QuoteEquipmentSection({
  equipment,
  totalUsd,
}: {
  equipment: EquipmentCalculationResult;
  totalUsd?: unknown;
}) {
  const headerTotal = totalUsd
    ? formatCurrency(Number(totalUsd))
    : formatCurrency(equipment.totalEquipmentCost);

  return (
    <CalculatorLineItemsCard
      title="Equipment Quote"
      description="BOM quantities drive equipment hours and rental pricing."
      headerRight={
        <p className="text-lg font-bold tabular-nums text-paper">{headerTotal}</p>
      }
    >
      <div className="border-b border-line">
        <div className="border-b border-line px-5 py-4">
          <h4 className="text-sm font-semibold text-paper">Hour breakdown</h4>
          <p className="mt-1 text-xs text-muted">
            Quantity × hours per unit from admin timing estimates.
          </p>
        </div>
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
              {equipment.hourBreakdown.length > 0 ? (
                equipment.hourBreakdown.map((row) => (
                  <tr key={row.itemKey}>
                    <td className="font-medium text-paper">{row.label}</td>
                    <td className="text-muted">{row.equipmentProduct}</td>
                    <td className="col-numeric cell-numeric text-muted">
                      {formatCount(row.quantity)}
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
      </div>

      {equipment.sections.map((section) => (
        <EquipmentSectionTable key={section.equipmentProduct} section={section} />
      ))}

      <div className="calculator-line-items-footer">
        <span></span>
        <span className="calculator-line-items-footer-total">
          <span className="calculator-line-items-footer-label">Total equipment cost: </span>
          {formatCurrency(equipment.totalEquipmentCost)}
        </span>
      </div>
    </CalculatorLineItemsCard>
  );
}
