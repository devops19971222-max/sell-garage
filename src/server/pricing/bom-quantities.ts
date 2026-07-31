import type { MaterialBomLine } from "@prisma/client";
import { buildComponentCounts } from "@/server/pricing/material-global-quantity";
import {
  derivePurlinBayCount,
  type BomDerivedQuantities,
} from "@/domain/bom-quantities";

export { derivePurlinBayCount, type BomDerivedQuantities };

export type DeriveBomQuantitiesInput = {
  parkingSpaces: number;
  productCode: string;
  structureType: string;
  bomLines: MaterialBomLine[];
  cantileverPurlinsPerBeam?: number;
  tSpanPurlinsPerBeam?: number;
  globalRules?: Array<{ component: string; quantity: number; perComponent: string; sortOrder?: number }>;
};

export type PurlinDerivationConfig = {
  cantileverPurlinsPerBeam: number;
  tSpanPurlinsPerBeam: number;
};

const DEFAULT_PURLIN_CONFIG: PurlinDerivationConfig = {
  cantileverPurlinsPerBeam: 4,
  tSpanPurlinsPerBeam: 8,
};


/** Derive structural column count from parking spaces and structure type. */
export function deriveColumnCountFromParkingSpaces(
  parkingSpaces: number,
  structureType: string,
) {
  if (structureType === "T-span") {
    return Math.ceil(parkingSpaces / 4) + 1;
  }
  return Math.ceil(parkingSpaces / 2) + 1;
}

export function purlinsPerBeamForStructure(
  structureType: string,
  config: PurlinDerivationConfig = DEFAULT_PURLIN_CONFIG,
) {
  return structureType === "T-span"
    ? config.tSpanPurlinsPerBeam
    : config.cantileverPurlinsPerBeam;
}

/** Full/Semi: roundup(columns − 1) × N. T-span: roundup(columns − 1) × M. */
export function derivePurlinCount(
  totalColumns: number,
  structureType: string,
  config: PurlinDerivationConfig = DEFAULT_PURLIN_CONFIG,
) {
  return derivePurlinBayCount(totalColumns) * purlinsPerBeamForStructure(structureType, config);
}

function componentQuantity(
  totalColumns: number,
  bomLines: MaterialBomLine[],
  component: string,
) {
  const line = bomLines.find((entry) => entry.component === component);
  if (!line) return 0;
  return totalColumns * line.quantityPerColumn;
}

function supportTubeQuantity(totalColumns: number, bomLines: MaterialBomLine[]) {
  return componentQuantity(totalColumns, bomLines, "SupportTube");
}

/** Derive BOM totals from parking spaces and the product/structure BOM recipe. */
export function deriveBomQuantitiesFromParkingSpaces(
  input: DeriveBomQuantitiesInput,
): BomDerivedQuantities {
  const config: PurlinDerivationConfig = {
    cantileverPurlinsPerBeam:
      input.cantileverPurlinsPerBeam ?? DEFAULT_PURLIN_CONFIG.cantileverPurlinsPerBeam,
    tSpanPurlinsPerBeam:
      input.tSpanPurlinsPerBeam ?? DEFAULT_PURLIN_CONFIG.tSpanPurlinsPerBeam,
  };
  const totalColumns = deriveColumnCountFromParkingSpaces(
    input.parkingSpaces,
    input.structureType,
  );
  const bomLines = input.bomLines.filter(
    (line) =>
      line.productCode === input.productCode && line.structureType === input.structureType,
  );
  const purlinCount = derivePurlinCount(totalColumns, input.structureType, config);

  if (input.globalRules && input.globalRules.length > 0) {
    const counts = buildComponentCounts(
      {
        totalColumns,
        totalPurlins: purlinCount,
        totalSPurlins: purlinCount,
      },
      input.globalRules,
    );

    return {
      parkingSpaces: input.parkingSpaces,
      productCode: input.productCode,
      structureType: input.structureType,
      totalColumns,
      totalBeams: counts.Beam ?? componentQuantity(totalColumns, bomLines, "Beam"),
      totalPurlins: purlinCount,
      totalSPurlins: purlinCount,
      totalBoltingPlates: counts.Plate ?? componentQuantity(totalColumns, bomLines, "Plate"),
      totalSupportTubes: supportTubeQuantity(totalColumns, bomLines),
    };
  }

  return {
    parkingSpaces: input.parkingSpaces,
    productCode: input.productCode,
    structureType: input.structureType,
    totalColumns,
    totalBeams: componentQuantity(totalColumns, bomLines, "Beam"),
    totalPurlins: purlinCount,
    totalSPurlins: purlinCount,
    totalBoltingPlates: componentQuantity(totalColumns, bomLines, "Plate"),
    totalSupportTubes: supportTubeQuantity(totalColumns, bomLines),
  };
}

export function bomQuantitiesToMaterialInput(quantities: BomDerivedQuantities) {
  return {
    productCode: quantities.productCode,
    structureType: quantities.structureType,
    totalColumns: quantities.totalColumns,
    totalBeams: quantities.totalBeams,
    totalPurlins: quantities.totalPurlins,
    totalSPurlins: quantities.totalSPurlins,
    totalBoltingPlates: quantities.totalBoltingPlates,
  };
}

export function bomQuantitiesToLaborInput(
  quantities: BomDerivedQuantities,
  options: { prevailingWage: boolean; perDiem: boolean },
) {
  return {
    totalColumns: quantities.totalColumns,
    totalBeams: quantities.totalBeams,
    totalPurlins: quantities.totalPurlins,
    totalSPurlins: quantities.totalSPurlins,
    totalSupportTubes: quantities.totalSupportTubes,
    prevailingWage: options.prevailingWage,
    perDiem: options.perDiem,
  };
}

export function bomQuantitiesToEquipmentInput(quantities: BomDerivedQuantities) {
  return {
    totalColumns: quantities.totalColumns,
    totalBeams: quantities.totalBeams,
    totalPurlins: quantities.totalPurlins,
    totalSPurlins: quantities.totalSPurlins,
    totalSupportTubes: quantities.totalSupportTubes,
  };
}
