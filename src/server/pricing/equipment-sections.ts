import type { EquipmentRentalMetric } from "@/server/pricing/equipment-rates";
import { round2, scaleUnitsForMaxDays } from "./equipment-math";
import type { EquipmentSectionResult } from "./equipment-types";

export function buildRentalSection(params: {
  equipmentProduct: string;
  category: string;
  totalHours: number;
  workingHoursPerDay: number;
  minUnits: number;
  maxUnits: number;
  maxDaysPerJob: number;
  rentalRateUsd: number;
  rentalMetric: EquipmentRentalMetric;
  transportRateUsd: number;
}): EquipmentSectionResult | null {
  if (params.totalHours <= 0) return null;

  const { unitCount, billableDays, daysNeeded } = scaleUnitsForMaxDays({
    totalHours: params.totalHours,
    workingHoursPerDay: params.workingHoursPerDay,
    minUnits: params.minUnits,
    maxUnits: params.maxUnits,
    maxDaysPerJob: params.maxDaysPerJob,
  });

  const rentalCostUsd =
    params.rentalMetric === "hour"
      ? params.totalHours * params.rentalRateUsd
      : billableDays * params.rentalRateUsd * unitCount;
  const transportCostUsd = params.transportRateUsd * unitCount;
  const totalCostUsd = rentalCostUsd + transportCostUsd;

  const rentalLineItem =
    params.rentalMetric === "hour"
      ? {
          description: `${params.category} rental`,
          quantity: params.totalHours,
          unit: "hours",
          unitPrice: params.rentalRateUsd,
          lineTotal: rentalCostUsd,
        }
      : {
          description: `${params.category} rental`,
          quantity: billableDays,
          unit: "days",
          unitPrice: params.rentalRateUsd,
          lineTotal: rentalCostUsd,
        };

  const lineItems = [
    rentalLineItem,
    {
      description: `${params.category} transportation`,
      quantity: unitCount,
      unit: "one time",
      unitPrice: params.transportRateUsd,
      lineTotal: transportCostUsd,
    },
  ];

  return {
    equipmentProduct: params.equipmentProduct,
    category: params.category,
    totalHours: round2(params.totalHours),
    daysNeeded,
    billableDays,
    workingHoursPerDay: round2(params.workingHoursPerDay),
    unitCount,
    rentalCostUsd: round2(rentalCostUsd),
    transportCostUsd: round2(transportCostUsd),
    totalCostUsd: round2(totalCostUsd),
    lineItems: lineItems.map((item) => ({
      ...item,
      quantity: round2(item.quantity),
      unitPrice: round2(item.unitPrice),
      lineTotal: round2(item.lineTotal),
    })),
  };
}
