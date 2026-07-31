import { measureForValueDriver, normalizeFootingValueDriver } from "@/lib/footing-drivers";
import type { FootingLaborLine, LaborRole } from "@prisma/client";
import { lineTotalForMeasure, round2 } from "./footing-math";
import type { FootingLineItem } from "./footing-types";

export const FIELD_LABOR_COMPONENT = "FieldLabor";
export const FIELD_LABOR_RATE_ROLE = "Field Worker";

export function fieldLaborRateUsd(roles: LaborRole[], laborRole = FIELD_LABOR_RATE_ROLE) {
  return roles.find((role) => role.role === laborRole)?.rateUsd ?? 0;
}

export function buildFootingLaborLineItems(
  laborLines: FootingLaborLine[],
  totalColumns: number,
  roles: LaborRole[],
): FootingLineItem[] {
  const items: FootingLineItem[] = [];

  for (const line of laborLines) {
    const laborRole = line.laborRole.trim() || FIELD_LABOR_RATE_ROLE;
    const hoursPerColumn = Number(line.hoursPerColumn) || 0;
    if (hoursPerColumn <= 0) continue;

    const unitPrice = fieldLaborRateUsd(roles, laborRole);
    const valueDriver = normalizeFootingValueDriver(line.valueDriver);
    const unit = measureForValueDriver(valueDriver);
    const quantity = totalColumns;
    const lengthPerUnit = hoursPerColumn;
    const lineTotal = lineTotalForMeasure(quantity, lengthPerUnit, unitPrice, unit);

    items.push({
      component: laborRole,
      materialKey: laborRole,
      quantity: round2(quantity),
      lengthPerUnit: round2(lengthPerUnit),
      unit,
      unitPrice: round2(unitPrice),
      lineTotal: round2(lineTotal),
      priceFound: unitPrice > 0,
    });
  }

  return items;
}
