import type {
  EquipmentConfig,
  EquipmentProduct,
  EquipmentTimingEstimate,
  FootingBomLine,
  FootingConfig,
  FootingEquipmentLine,
  FootingLaborLine,
  FootingLengthLine,
  FootingPrice,
  LaborConfig,
  LaborRole,
  LaborTimeEstimate,
  MaterialBomLine,
  MaterialConfig,
  MaterialPrice,
  MaterialQuantityRule,
  QuoteConfig,
  UsState,
} from "@prisma/client";
import type { EquipmentFleetSettingRecord } from "@/domain/equipment-fleet";
import {
  bomQuantitiesToEquipmentInput,
  bomQuantitiesToLaborInput,
} from "./bom-quantities";
import { filterByProductStructure } from "./category-scoped-estimates";
import { calculateEquipmentQuote } from "./equipment-calculator";
import { filterActiveEquipmentTimingEstimates } from "./equipment-timing-estimates";
import { calculateFootingQuote } from "./footing-calculator";
import { calculateLaborQuote } from "./labor-calculator";
import {
  calculateMaterialQuote,
  deriveBomQuantitiesFromParkingSpaces,
} from "./material-calculator";
import type { QuoteCalculationResult, QuoteInput } from "./types";

type PricingContext = {
  config: QuoteConfig;
  materialPrices: MaterialPrice[];
  materialBomLines: MaterialBomLine[];
  materialConfig: MaterialConfig;
  materialQuantityRules: MaterialQuantityRule[];
  footingConfig: FootingConfig;
  footingPrices: FootingPrice[];
  footingBomLines: FootingBomLine[];
  footingLengthLines: FootingLengthLine[];
  footingLaborLines: FootingLaborLine[];
  footingEquipmentLines: FootingEquipmentLine[];
  laborConfig: LaborConfig | null;
  laborRoles: LaborRole[];
  laborTimeEstimates: LaborTimeEstimate[];
  states: UsState[];
  equipmentProducts: EquipmentProduct[];
  equipmentConfig: EquipmentConfig | null;
  equipmentFleetSettings: EquipmentFleetSettingRecord[];
  equipmentTimingEstimates: EquipmentTimingEstimate[];
};

export function calculateNextSpanQuote(
  input: QuoteInput,
  context: PricingContext,
): QuoteCalculationResult {
  const {
    config,
    materialPrices,
    materialBomLines,
    materialConfig,
    materialQuantityRules,
    footingConfig,
    footingPrices,
    footingBomLines,
    footingLengthLines,
    footingLaborLines,
    footingEquipmentLines,
    laborConfig,
    laborRoles,
    laborTimeEstimates,
    states,
    equipmentProducts,
    equipmentConfig,
    equipmentFleetSettings,
    equipmentTimingEstimates,
  } = context;

  const totalSqFt = input.parkingSpaces * config.sqFtPerParkingSpace;
  const derived = deriveBomQuantitiesFromParkingSpaces({
    parkingSpaces: input.parkingSpaces,
    productCode: input.productCode,
    structureType: input.structureType,
    bomLines: materialBomLines,
    cantileverPurlinsPerBeam: materialConfig.cantileverPurlinsPerBeam,
    tSpanPurlinsPerBeam: materialConfig.tSpanPurlinsPerBeam,
    globalRules: materialQuantityRules,
  });

  const materialResult = calculateMaterialQuote(
    {
      parkingSpaces: derived.parkingSpaces,
      productCode: derived.productCode,
      structureType: derived.structureType,
      totalColumns: derived.totalColumns,
      totalBeams: derived.totalBeams,
      totalPurlins: derived.totalPurlins,
      totalSPurlins: derived.totalSPurlins,
      totalBoltingPlates: derived.totalBoltingPlates,
    },
    {
      prices: materialPrices,
      bomLines: materialBomLines,
      globalRules: materialQuantityRules,
      fabricationChargePercent: materialConfig.fabricationChargePercent,
    },
    derived,
  );

  const materialLineItems = [
    ...materialResult.lineItems.map((item) => ({
      category: "Material",
      description: item.component,
      quantity: item.quantity * item.lengthPerUnit,
      unit: item.unit,
      unitPrice: item.unitPrice,
      lineTotal: item.lineTotal,
    })),
    ...(materialResult.fabricationTotalUsd > 0
      ? [
          {
            category: "Material",
            description: `Fabrication costs (${(materialResult.fabricationChargePercent * 100).toFixed(0)}% of materials total)`,
            quantity: materialResult.materialSubtotalUsd,
            unit: "subtotal",
            unitPrice: materialResult.fabricationChargePercent,
            lineTotal: materialResult.fabricationTotalUsd,
          },
        ]
      : []),
  ];

  const materialTotal = materialResult.materialTotalUsd;

  const footingResult = calculateFootingQuote(
    {
      parkingSpaces: input.parkingSpaces,
      productCode: input.productCode,
      structureType: input.structureType,
      footingType: input.footingType,
      spreadFootingDepth: input.spreadFootingDepth,
    },
    derived,
    {
      config: footingConfig,
      prices: footingPrices,
      bomLines: footingBomLines,
      lengthLines: footingLengthLines,
      laborLines: footingLaborLines,
      equipmentLines: footingEquipmentLines,
      materialPrices,
      materialBomLines,
      defaultWorkingDays: equipmentConfig?.maxDaysPerJob ?? 1,
      equipmentConfig,
      equipmentProducts,
      equipmentFleetSettings,
      laborRoles,
    },
  );

  const footingLineItems = [
    ...footingResult.lineItems.map((item) => ({
      category: "Footings",
      description: item.component,
      quantity: item.unit === "QTY" ? item.quantity : item.quantity * item.lengthPerUnit,
      unit: item.unit,
      unitPrice: item.unitPrice,
      lineTotal: item.lineTotal,
    })),
    ...footingResult.laborLineItems.map((item) => ({
      category: "Footings",
      description: item.component,
      quantity: item.quantity * item.lengthPerUnit,
      unit: item.unit,
      unitPrice: item.unitPrice,
      lineTotal: item.lineTotal,
    })),
    ...footingResult.equipmentSections.flatMap((section) =>
      section.lineItems.map((item) => ({
        category: "Footings",
        description: `${section.category} — ${item.description}`,
        quantity: item.quantity,
        unit: item.unit,
        unitPrice: item.unitPrice,
        lineTotal: item.lineTotal,
      })),
    ),
  ];

  const footingsTotal = footingResult.footingsTotalUsd;

  const stateRecord = states.find((s) => s.stateCode === input.state);
  const outOfState = !stateRecord?.isInState;
  const laborTimeEstimatesForProject = filterByProductStructure(
    laborTimeEstimates,
    input.productCode,
    input.structureType,
  );

  let laborTotal = 0;
  let laborLineItems: QuoteCalculationResult["lineItems"] = [];

  if (laborConfig) {
    const laborInput = bomQuantitiesToLaborInput(derived, {
      prevailingWage: input.prevailingWage,
      perDiem: outOfState,
    });
    const laborResult = calculateLaborQuote(
      laborInput,
      { config: laborConfig, roles: laborRoles, timeEstimates: laborTimeEstimatesForProject },
      derived,
    );
    laborTotal = laborResult.totalLaborCost;
    laborLineItems = laborResult.lineItems.map((item) => ({
      category: "Labor",
      description: item.description,
      quantity: item.quantity,
      unit: item.unit,
      unitPrice: item.unitPrice,
      lineTotal: item.lineTotal,
    }));
  }

  let equipmentTotal = 0;
  let equipmentLineItems: QuoteCalculationResult["lineItems"] = [];

  if (equipmentConfig) {
    const timingEstimates = filterActiveEquipmentTimingEstimates(
      filterByProductStructure(
        equipmentTimingEstimates,
        input.productCode,
        input.structureType,
      ),
      equipmentProducts,
    );
    const equipmentInput = bomQuantitiesToEquipmentInput(derived);
    const equipmentResult = calculateEquipmentQuote(
      equipmentInput,
      {
        config: equipmentConfig,
        products: equipmentProducts,
        fleetSettings: equipmentFleetSettings,
        timingEstimates,
      },
      derived,
    );
    equipmentTotal = equipmentResult.totalEquipmentCost;
    equipmentLineItems = equipmentResult.lineItems.map((item) => ({
      category: "Equipment",
      description: `${item.category} — ${item.description}`,
      quantity: item.quantity,
      unit: item.unit,
      unitPrice: item.unitPrice,
      lineTotal: item.lineTotal,
    }));
  }

  const lineItems = [
    ...materialLineItems,
    ...laborLineItems,
    ...footingLineItems,
    ...equipmentLineItems,
  ];

  const subtotal = materialTotal + laborTotal + footingsTotal + equipmentTotal;
  const sellingPrice = subtotal / (1 - config.marginPercent);

  return {
    productCode: input.productCode,
    structureType: input.structureType,
    totalSqFt,
    columnCount: derived.totalColumns,
    materialTotalUsd: Number(materialTotal.toFixed(2)),
    laborTotalUsd: Number(laborTotal.toFixed(2)),
    footingsTotalUsd: Number(footingsTotal.toFixed(2)),
    equipmentTotalUsd: Number(equipmentTotal.toFixed(2)),
    subtotalUsd: Number(subtotal.toFixed(2)),
    marginPercent: config.marginPercent,
    sellingPriceUsd: Number(sellingPrice.toFixed(2)),
    lineItems: lineItems.map((item) => ({
      ...item,
      unitPrice: Number(item.unitPrice.toFixed(2)),
      lineTotal: Number(item.lineTotal.toFixed(2)),
    })),
  };
}
