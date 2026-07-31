import type { FootingEquipmentLine } from "@prisma/client";
import { normalizeFootingValueDriver } from "@/lib/footing-drivers";
import type { EquipmentHourLine } from "@/server/pricing/equipment-calculator";
import { round2 } from "./footing-math";

export type FootingEquipmentContext = {
  footingType: string;
  productCode: string;
  structureType: string;
  totalColumns: number;
};

export function buildFootingEquipmentHourLines(
  equipmentLines: FootingEquipmentLine[],
  ctx: FootingEquipmentContext,
): EquipmentHourLine[] {
  const relevant = equipmentLines
    .filter(
      (line) =>
        line.footingType === ctx.footingType &&
        line.productCode === ctx.productCode &&
        line.structureType === ctx.structureType,
    )
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const hourLines: EquipmentHourLine[] = [];

  for (const line of relevant) {
    const equipmentProduct = line.equipmentProduct.trim();
    if (!equipmentProduct) continue;

    const driver = normalizeFootingValueDriver(line.valueDriver);
    const hoursPerColumn = Number(line.hoursPerColumn) || 0;
    if (hoursPerColumn <= 0) continue;

    let quantity = ctx.totalColumns;
    let hours = ctx.totalColumns * hoursPerColumn;

    if (driver !== "hoursPerColumn") {
      quantity = ctx.totalColumns;
      hours = ctx.totalColumns * hoursPerColumn;
    }

    hourLines.push({
      itemKey: `footing_${equipmentProduct.toLowerCase()}`,
      label: `${equipmentProduct} (footing)`,
      quantity: round2(quantity),
      hoursPerUnit: round2(hoursPerColumn),
      hours: round2(hours),
      equipmentProduct,
    });
  }

  return hourLines;
}
