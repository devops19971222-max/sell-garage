import { buildingLabelForIndex } from "@/lib/building-label";
import {
  DEFAULT_BUILDING_CLEAR_HEIGHT_FT,
  DEFAULT_BUILDING_FINISH,
  DEFAULT_BUILDING_TRIM,
  formatBuildingAngle,
  formatBuildingClearHeight,
} from "@/constants/building-appearance-fields";
import type { ProposalBuilding } from "@/server/proposals/quote-structure-table";

export type FinishTableRow = {
  structureNo: string;
  roofType: string;
  finish: string;
  color: string;
  trim: string;
  angle: string;
  clearHeight: string;
};

function displayProposalValue(value?: string | null, fallback = "—") {
  const trimmed = value?.trim();
  return trimmed || fallback;
}

export function buildFinishTableRows(buildings: ProposalBuilding[]): FinishTableRow[] {
  return buildings.map((building, index) => {
    const label = building.label?.trim() || buildingLabelForIndex(index);

    return {
      structureNo: `Building ${label}`,
      roofType: displayProposalValue(building.solarOrNonSolar),
      finish: building.finish ?? DEFAULT_BUILDING_FINISH,
      color: displayProposalValue(building.color),
      trim: building.trim ?? DEFAULT_BUILDING_TRIM,
      angle: formatBuildingAngle(building.angleDegrees),
      clearHeight: formatBuildingClearHeight(building.clearHeightFt ?? DEFAULT_BUILDING_CLEAR_HEIGHT_FT),
    };
  });
}
