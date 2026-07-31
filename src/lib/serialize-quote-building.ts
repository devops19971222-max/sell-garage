import type { getQuoteById } from "@/server/quotes/quote.repository";

type QuoteBuildingRecord = NonNullable<
  Awaited<ReturnType<typeof getQuoteById>>
>["buildings"][number];

export type SerializedQuoteBuilding = {
  id: string;
  label: string;
  productCode: string;
  structureType: string;
  parkingSpaces: number;
  footingType: string;
  prevailingWage: boolean;
  solarOrNonSolar: string | null;
  finish: string;
  color: string | null;
  trim: string;
  angleDegrees: number | null;
  clearHeightFt: number;
  totalSqFt: number | null;
  materialTotalUsd: number | null;
  laborTotalUsd: number | null;
  footingsTotalUsd: number | null;
  equipmentTotalUsd: number | null;
  subtotalUsd: number | null;
  sellingPriceUsd: number | null;
};

function toPlainNumber(value: unknown): number | null {
  if (value == null) return null;
  if (typeof value === "number") return value;
  if (typeof value === "object" && value !== null && "toNumber" in value) {
    return Number(value);
  }
  const parsed = Number(value);
  return Number.isNaN(parsed) ? null : parsed;
}

export function serializeQuoteBuilding(building: QuoteBuildingRecord): SerializedQuoteBuilding {
  return {
    id: building.id,
    label: building.label,
    productCode: building.productCode,
    structureType: building.structureType,
    parkingSpaces: building.parkingSpaces,
    footingType: building.footingType,
    prevailingWage: building.prevailingWage,
    solarOrNonSolar: building.solarOrNonSolar,
    finish: building.finish,
    color: building.color,
    trim: building.trim,
    angleDegrees: building.angleDegrees,
    clearHeightFt: building.clearHeightFt,
    totalSqFt: building.totalSqFt,
    materialTotalUsd: toPlainNumber(building.materialTotalUsd),
    laborTotalUsd: toPlainNumber(building.laborTotalUsd),
    footingsTotalUsd: toPlainNumber(building.footingsTotalUsd),
    equipmentTotalUsd: toPlainNumber(building.equipmentTotalUsd),
    subtotalUsd: toPlainNumber(building.subtotalUsd),
    sellingPriceUsd: toPlainNumber(building.sellingPriceUsd),
  };
}
