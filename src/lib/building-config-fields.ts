import { isPowderCoatingFinish } from "@/constants/building-appearance-fields";
import type { BuildingFormState } from "@/domain/building-form";

/** Apply finish change and clear/reset color per powder-coating rules. */
export function applyBuildingFinish(
  building: BuildingFormState,
  nextFinish: string,
): BuildingFormState {
  return {
    ...building,
    finish: nextFinish,
    color: isPowderCoatingFinish(nextFinish) ? (building.color ?? "NA") : null,
  };
}

export function showsBuildingColorField(finish: string) {
  return isPowderCoatingFinish(finish);
}

export function updateBuildingField<K extends keyof BuildingFormState>(
  building: BuildingFormState,
  key: K,
  value: BuildingFormState[K],
): BuildingFormState {
  return { ...building, [key]: value };
}
