export function round2(value: number) {
  return Number(value.toFixed(2));
}

export function lineTotalForMeasure(
  quantity: number,
  lengthPerUnit: number,
  unitPrice: number,
  measure: string,
) {
  const measureUpper = measure.toUpperCase();
  if (measureUpper === "LF" || measureUpper === "SQFT" || measureUpper === "HRS") {
    return quantity * lengthPerUnit * unitPrice;
  }
  return quantity * unitPrice;
}
