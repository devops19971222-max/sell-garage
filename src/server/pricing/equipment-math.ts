import type { EquipmentHourLine, EquipmentQuantityInput } from "./equipment-types";

export const EQUIPMENT_INPUT_FIELDS = [
  "totalColumns",
  "totalBeams",
  "totalPurlins",
  "totalSPurlins",
  "totalSupportTubes",
] as const;

type InputField = (typeof EQUIPMENT_INPUT_FIELDS)[number];

export function round2(value: number) {
  return Number(value.toFixed(2));
}

export function quantityForField(input: EquipmentQuantityInput, field: string) {
  if (!EQUIPMENT_INPUT_FIELDS.includes(field as InputField)) return 0;
  return input[field as InputField];
}

export function sumHoursForEquipment(lines: EquipmentHourLine[], equipmentProduct: string) {
  const normalized = equipmentProduct.trim();
  return lines
    .filter((line) => line.equipmentProduct === normalized)
    .reduce((sum, line) => sum + line.hours, 0);
}

export function scaleUnitsForMaxDays(params: {
  totalHours: number;
  workingHoursPerDay: number;
  minUnits: number;
  maxUnits: number;
  maxDaysPerJob: number;
}) {
  const daysPerUnit = params.totalHours / params.workingHoursPerDay;
  let unitCount = params.minUnits;
  let billableDays = Math.ceil(daysPerUnit / unitCount);

  while (billableDays > params.maxDaysPerJob && unitCount < params.maxUnits) {
    unitCount += 1;
    billableDays = Math.ceil(daysPerUnit / unitCount);
  }

  const daysNeeded = Math.ceil(daysPerUnit / params.minUnits);

  return { unitCount, billableDays, daysNeeded };
}
