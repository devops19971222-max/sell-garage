import { isFootingOnlyEquipmentProduct } from "@/lib/equipment-runtime";
import type { EquipmentTimingEstimate } from "@prisma/client";
import { quantityForField } from "./equipment-math";
import type { EquipmentHourLine, EquipmentQuantityInput } from "./equipment-types";

function structureTimingEstimates(timingEstimates: EquipmentTimingEstimate[]) {
  return timingEstimates.filter(
    (estimate) => !isFootingOnlyEquipmentProduct(estimate.equipmentProduct),
  );
}

export function buildHourBreakdown(
  input: EquipmentQuantityInput,
  timingEstimates: EquipmentTimingEstimate[],
): EquipmentHourLine[] {
  return structureTimingEstimates(timingEstimates).map((estimate) => {
    const quantity = quantityForField(input, estimate.inputField);
    const hoursPerUnit = estimate.hoursPerUnit;
    return {
      itemKey: estimate.itemKey,
      label: estimate.itemKey,
      quantity,
      hoursPerUnit,
      hours: quantity * hoursPerUnit,
      equipmentProduct: estimate.equipmentProduct.trim(),
    };
  });
}

export function recipeEquipmentProducts(
  timingEstimates: EquipmentTimingEstimate[],
  footingHourLines: EquipmentHourLine[] = [],
): string[] {
  const seen = new Set<string>();
  const ordered: string[] = [];

  for (const estimate of structureTimingEstimates(timingEstimates)) {
    const product = estimate.equipmentProduct.trim();
    if (!product || seen.has(product)) continue;
    seen.add(product);
    ordered.push(product);
  }

  for (const line of footingHourLines) {
    const product = line.equipmentProduct.trim();
    if (!product || seen.has(product)) continue;
    seen.add(product);
    ordered.push(product);
  }

  return ordered;
}
