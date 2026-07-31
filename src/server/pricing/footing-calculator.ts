import type {
  FootingBomLine,
  FootingConfig,
  FootingEquipmentLine,
  FootingLaborLine,
  FootingLengthLine,
  FootingPrice,
  MaterialBomLine,
  MaterialPrice,
  LaborRole,
  EquipmentConfig,
  EquipmentProduct,
} from "@prisma/client";
import { DEFAULT_QUOTE_FOOTING_TYPE } from "@/constants/footing-price-fields";
import type { EquipmentFleetSettingRecord } from "@/domain/equipment-fleet";
import type { BomDerivedQuantities } from "./bom-quantities";
import {
  calculateFootingEquipmentSections,
} from "./equipment-calculator";
import { buildFootingEquipmentHourLines, type FootingEquipmentContext } from "./footing-equipment-hours";
import { buildFootingLaborLineItems } from "./footing-labor-lines";
import { buildFootingMaterialLineItems } from "./footing-line-items";
import { round2 } from "./footing-math";
import type {
  FootingCalculationResult,
  FootingCalculatorInput,
} from "./footing-types";

export type {
  FootingType,
  FootingCalculatorInput,
  FootingLineItem,
  FootingDerivedQuantities,
  FootingCalculationResult,
} from "./footing-types";
export { FOOTING_TYPES } from "./footing-types";

type FootingContext = {
  config: FootingConfig;
  prices: FootingPrice[];
  bomLines: FootingBomLine[];
  lengthLines: FootingLengthLine[];
  laborLines: FootingLaborLine[];
  equipmentLines: FootingEquipmentLine[];
  materialPrices: MaterialPrice[];
  materialBomLines: MaterialBomLine[];
  defaultWorkingDays?: number;
  equipmentConfig?: EquipmentConfig | null;
  equipmentProducts?: EquipmentProduct[];
  equipmentFleetSettings?: EquipmentFleetSettingRecord[];
  laborRoles?: LaborRole[];
};

export function calculateFootingQuote(
  input: FootingCalculatorInput,
  derived: BomDerivedQuantities,
  context: FootingContext,
): FootingCalculationResult {
  const workingDays = input.workingDays ?? context.defaultWorkingDays ?? 1;

  if (input.footingType === DEFAULT_QUOTE_FOOTING_TYPE) {
    return {
      inputs: input,
      derived,
      footingDerived: {
        parkingSpaces: derived.parkingSpaces,
        totalColumns: derived.totalColumns,
        anchorBolts: 0,
        footingPlates: 0,
        helixColumns: 0,
      },
      lineItems: [],
      laborLineItems: [],
      equipmentHourLines: [],
      equipmentSections: [],
      materialTotalUsd: 0,
      laborTotalUsd: 0,
      equipmentTotalUsd: 0,
      workingDays,
      footingsTotalUsd: 0,
    };
  }

  const {
    config,
    prices,
    bomLines,
    lengthLines,
    laborLines,
    equipmentLines,
    materialPrices,
    materialBomLines,
    laborRoles = [],
  } = context;

  const totalColumns = derived.totalColumns;

  const relevantLaborLines = laborLines
    .filter(
      (line) =>
        line.footingType === input.footingType &&
        line.productCode === input.productCode &&
        line.structureType === input.structureType,
    )
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const equipmentCtx: FootingEquipmentContext = {
    footingType: input.footingType,
    productCode: input.productCode,
    structureType: input.structureType,
    totalColumns,
  };

  const equipmentHourLines = buildFootingEquipmentHourLines(equipmentLines, equipmentCtx);

  const { lineItems, footingDerived } = buildFootingMaterialLineItems({
    input,
    totalColumns,
    parkingSpaces: derived.parkingSpaces,
    workingDays,
    config,
    prices,
    bomLines,
    lengthLines,
    materialPrices,
    materialBomLines,
  });

  const laborLineItems = buildFootingLaborLineItems(relevantLaborLines, totalColumns, laborRoles);

  const materialTotalUsd = round2(lineItems.reduce((sum, item) => sum + item.lineTotal, 0));
  const laborTotalUsd = round2(laborLineItems.reduce((sum, item) => sum + item.lineTotal, 0));

  const equipmentSections =
    context.equipmentConfig && context.equipmentProducts && context.equipmentFleetSettings
      ? calculateFootingEquipmentSections(equipmentHourLines, {
          config: context.equipmentConfig,
          products: context.equipmentProducts,
          fleetSettings: context.equipmentFleetSettings,
        })
      : [];

  const equipmentTotalUsd = round2(
    equipmentSections.reduce((sum, section) => sum + section.totalCostUsd, 0),
  );

  const footingsTotalUsd = round2(materialTotalUsd + laborTotalUsd + equipmentTotalUsd);

  return {
    inputs: input,
    derived,
    footingDerived,
    lineItems,
    laborLineItems,
    equipmentHourLines,
    equipmentSections,
    materialTotalUsd,
    laborTotalUsd,
    equipmentTotalUsd,
    workingDays,
    footingsTotalUsd,
  };
}
