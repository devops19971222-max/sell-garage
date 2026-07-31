export const BUILDING_FINISH_OPTIONS = [
  "Hot-Dip Galvanizing (HDG)",
  "Powder Coating",
] as const;

export const BUILDING_COLOR_OPTIONS = [
  "NA",
  "White",
  "Charcoal/Dark Gray",
  "Black",
  "Quaker Gray/Light Gray",
  "Brown",
] as const;

export const BUILDING_TRIM_OPTIONS = ["NA", "Edge Trim", "Weather Trim", "Fascia"] as const;

export const BUILDING_CLEAR_HEIGHT_FT_OPTIONS = [9, 10, 11, 12, 13, 14] as const;

export const BUILDING_ANGLE_DEGREE_OPTIONS = Array.from({ length: 16 }, (_, degree) => degree);

export type BuildingFinish = (typeof BUILDING_FINISH_OPTIONS)[number];
export type BuildingColor = (typeof BUILDING_COLOR_OPTIONS)[number];
export type BuildingTrim = (typeof BUILDING_TRIM_OPTIONS)[number];

export const DEFAULT_BUILDING_FINISH: BuildingFinish = "Hot-Dip Galvanizing (HDG)";
export const DEFAULT_BUILDING_TRIM: BuildingTrim = "NA";
export const DEFAULT_BUILDING_CLEAR_HEIGHT_FT = 9;

export function isPowderCoatingFinish(finish: string) {
  return finish === "Powder Coating";
}

export function formatBuildingAngle(angleDegrees: number | null | undefined) {
  if (angleDegrees === null || angleDegrees === undefined) {
    return "NA";
  }

  return `${angleDegrees}°`;
}

export function formatBuildingClearHeight(clearHeightFt: number) {
  return `${clearHeightFt} ft`;
}
