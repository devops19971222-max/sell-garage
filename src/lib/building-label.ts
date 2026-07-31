export const MAX_BUILDINGS_PER_QUOTE = 15;

export function buildingLabelForIndex(index: number): string {
  return String.fromCharCode(65 + index);
}
