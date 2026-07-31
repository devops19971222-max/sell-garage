export function formatCalculatorCount(value: number) {
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}
