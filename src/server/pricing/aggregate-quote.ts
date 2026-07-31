import type { QuoteCalculationResult } from "@/server/pricing/types";

function sum(values: number[]) {
  return values.reduce((total, value) => total + value, 0);
}

function uniqueValues(values: string[]) {
  return [...new Set(values)];
}

export function aggregateQuoteCalculations(
  results: QuoteCalculationResult[],
): QuoteCalculationResult {
  if (results.length === 0) {
    throw new Error("At least one building calculation is required.");
  }

  const productCodes = uniqueValues(results.map((result) => result.productCode));
  const structureTypes = uniqueValues(results.map((result) => result.structureType));

  return {
    productCode: productCodes.length === 1 ? productCodes[0] : "Multiple",
    structureType: structureTypes.length === 1 ? structureTypes[0] : "Multiple",
    totalSqFt: sum(results.map((result) => result.totalSqFt)),
    columnCount: sum(results.map((result) => result.columnCount)),
    materialTotalUsd: sum(results.map((result) => result.materialTotalUsd)),
    laborTotalUsd: sum(results.map((result) => result.laborTotalUsd)),
    footingsTotalUsd: sum(results.map((result) => result.footingsTotalUsd)),
    equipmentTotalUsd: sum(results.map((result) => result.equipmentTotalUsd)),
    subtotalUsd: sum(results.map((result) => result.subtotalUsd)),
    marginPercent: results[0].marginPercent,
    sellingPriceUsd: sum(results.map((result) => result.sellingPriceUsd)),
    lineItems: [],
  };
}
