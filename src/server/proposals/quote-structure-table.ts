import { buildingLabelForIndex } from "@/lib/building-label";
import {
  DEFAULT_BUILDING_CLEAR_HEIGHT_FT,
  DEFAULT_BUILDING_FINISH,
  DEFAULT_BUILDING_TRIM,
} from "@/constants/building-appearance-fields";
import { beamLengthForBuilding, type ProposalBomContext } from "@/server/proposals/proposal-bom-context";

export const DEPTH_FT_PER_PARKING_SPACE = 9;

export type ProposalBuilding = {
  label?: string | null;
  productCode: string;
  structureType: string;
  parkingSpaces: number;
  sortOrder?: number;
  solarOrNonSolar?: string | null;
  finish?: string;
  color?: string | null;
  trim?: string;
  angleDegrees?: number | null;
  clearHeightFt?: number;
};

export type StructureTableRow = {
  structureNo: string;
  width: number;
  depth: number;
  parkingSpaces: number;
  model: string;
  type: string;
  squareFeet: number;
};

export type StructureTableTotals = {
  parkingSpaces: number;
  squareFeet: number;
};

export type QuoteBuildingsSource = {
  productCode: string;
  structureType: string;
  parkingSpaces: number;
  solarOrNonSolar?: string | null;
  buildings?: ProposalBuilding[];
};

export function formatProposalStructureType(structureType: string): string {
  switch (structureType) {
    case "Full-cantilever":
      return "Full";
    case "Semi-cantilever":
      return "Semi";
    default:
      return structureType;
  }
}

export function deriveDepthFromParkingSpaces(
  structureType: string,
  parkingSpaces: number,
): number {
  if (structureType === "T-span") {
    return Math.ceil(parkingSpaces / 2) * DEPTH_FT_PER_PARKING_SPACE;
  }

  return parkingSpaces * DEPTH_FT_PER_PARKING_SPACE;
}

export function resolveProposalBuildings(quote: QuoteBuildingsSource): ProposalBuilding[] {
  if (quote.buildings && quote.buildings.length > 0) {
    return [...quote.buildings].sort((left, right) => (left.sortOrder ?? 0) - (right.sortOrder ?? 0));
  }

  return [
    {
      label: buildingLabelForIndex(0),
      productCode: quote.productCode,
      structureType: quote.structureType,
      parkingSpaces: quote.parkingSpaces,
      sortOrder: 0,
      solarOrNonSolar: quote.solarOrNonSolar,
      finish: DEFAULT_BUILDING_FINISH,
      color: null,
      trim: DEFAULT_BUILDING_TRIM,
      angleDegrees: null,
      clearHeightFt: DEFAULT_BUILDING_CLEAR_HEIGHT_FT,
    },
  ];
}

export function buildStructureTableRows(
  buildings: ProposalBuilding[],
  bomContext: ProposalBomContext,
): { rows: StructureTableRow[]; totals: StructureTableTotals } {
  const rows = buildings.map((building, index) => {
    const width = beamLengthForBuilding(
      building.productCode,
      building.structureType,
      bomContext,
    );
    const depth = deriveDepthFromParkingSpaces(building.structureType, building.parkingSpaces);
    const squareFeet = width * depth;
    const label = building.label?.trim() || buildingLabelForIndex(index);

    return {
      structureNo: `Building ${label}`,
      width,
      depth,
      parkingSpaces: building.parkingSpaces,
      model: building.productCode,
      type: formatProposalStructureType(building.structureType),
      squareFeet,
    };
  });

  const totals = rows.reduce(
    (accumulator, row) => ({
      parkingSpaces: accumulator.parkingSpaces + row.parkingSpaces,
      squareFeet: accumulator.squareFeet + row.squareFeet,
    }),
    { parkingSpaces: 0, squareFeet: 0 },
  );

  return { rows, totals };
}
