import { DEFAULT_QUOTE_FOOTING_TYPE } from "@/constants/footing-price-fields";
import type {
  QuoteBreakdowns,
  QuoteForBreakdown,
} from "@/domain/quote-breakdowns";
import { db } from "@/lib/db";
import { listEquipmentFleetSettings } from "@/server/admin/equipment-fleet-settings";
import { aggregateQuoteCalculations } from "@/server/pricing/aggregate-quote";
import {
  bomQuantitiesToEquipmentInput,
  bomQuantitiesToLaborInput,
} from "@/server/pricing/bom-quantities";
import { filterByProductStructure } from "@/server/pricing/category-scoped-estimates";
import {
  calculateEquipmentQuote,
} from "@/server/pricing/equipment-calculator";
import { filterActiveEquipmentTimingEstimates } from "@/server/pricing/equipment-timing-estimates";
import {
  calculateFootingQuote,
} from "@/server/pricing/footing-calculator";
import {
  calculateLaborQuote,
} from "@/server/pricing/labor-calculator";
import {
  calculateMaterialQuote,
  deriveBomQuantitiesFromParkingSpaces,
} from "@/server/pricing/material-calculator";
import { calculateNextSpanQuote } from "@/server/pricing/nextspan-calculator";
import type {
  BuildingQuoteInput,
  MultiBuildingQuoteCalculationResult,
  QuoteInput,
} from "@/server/pricing/types";

export type {
  QuoteBreakdowns,
  QuoteForBreakdown,
} from "@/domain/quote-breakdowns";

export async function loadPricingContext() {
  const [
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
  ] = await Promise.all([
    db.quoteConfig.findUniqueOrThrow({ where: { id: "default" } }),
    db.materialPrice.findMany(),
    db.materialBomLine.findMany({ orderBy: { sortOrder: "asc" } }),
    db.materialConfig.findUniqueOrThrow({ where: { id: "default" } }),
    db.materialQuantityRule.findMany({ orderBy: { sortOrder: "asc" } }),
    db.footingConfig.findUniqueOrThrow({ where: { id: "default" } }),
    db.footingPrice.findMany(),
    db.footingBomLine.findMany({ orderBy: { sortOrder: "asc" } }),
    db.footingLengthLine.findMany({ orderBy: { sortOrder: "asc" } }),
    db.footingLaborLine.findMany({ orderBy: { sortOrder: "asc" } }),
    db.footingEquipmentLine.findMany({ orderBy: { sortOrder: "asc" } }),
    db.laborConfig.findUnique({ where: { id: "default" } }),
    db.laborRole.findMany({ orderBy: { sortOrder: "asc" } }),
    db.laborTimeEstimate.findMany({
      orderBy: [
        { productCode: "asc" },
        { structureType: "asc" },
        { sortOrder: "asc" },
      ],
    }),
    db.usState.findMany(),
    db.equipmentProduct.findMany(),
    db.equipmentConfig.findUnique({ where: { id: "default" } }),
    listEquipmentFleetSettings(),
    db.equipmentTimingEstimate.findMany({
      orderBy: [
        { productCode: "asc" },
        { structureType: "asc" },
        { sortOrder: "asc" },
      ],
    }),
  ]);

  return {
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
  };
}

function toQuoteInput(
  building: BuildingQuoteInput,
  project?: { state?: string },
): QuoteInput {
  return {
    ...building,
    state: project?.state,
  };
}

export async function calculateQuoteFromDb(input: QuoteInput) {
  const context = await loadPricingContext();
  return calculateNextSpanQuote(input, context);
}

export async function calculateMultiBuildingQuoteFromDb(
  buildings: BuildingQuoteInput[],
  project?: { state?: string },
): Promise<MultiBuildingQuoteCalculationResult> {
  const context = await loadPricingContext();
  const results = buildings.map((building) =>
    calculateNextSpanQuote(toQuoteInput(building, project), context),
  );

  return {
    buildings: results,
    aggregate: aggregateQuoteCalculations(results),
  };
}

function deriveQuoteBom(
  context: Awaited<ReturnType<typeof loadPricingContext>>,
  quote: QuoteForBreakdown,
) {
  return deriveBomQuantitiesFromParkingSpaces({
    parkingSpaces: quote.parkingSpaces,
    productCode: quote.productCode,
    structureType: quote.structureType,
    bomLines: context.materialBomLines,
    cantileverPurlinsPerBeam:
      context.materialConfig.cantileverPurlinsPerBeam,
    tSpanPurlinsPerBeam: context.materialConfig.tSpanPurlinsPerBeam,
    globalRules: context.materialQuantityRules,
  });
}

export async function calculateQuoteBreakdownsForQuote(
  quote: QuoteForBreakdown,
): Promise<QuoteBreakdowns> {
  const context = await loadPricingContext();
  const derived = deriveQuoteBom(context, quote);
  const footingType = quote.footingType ?? DEFAULT_QUOTE_FOOTING_TYPE;

  const material = calculateMaterialQuote(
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
      prices: context.materialPrices,
      bomLines: context.materialBomLines,
      globalRules: context.materialQuantityRules,
      fabricationChargePercent:
        context.materialConfig.fabricationChargePercent,
    },
    derived,
  );

  const stateRecord = context.states.find(
    (state) => state.stateCode === quote.state,
  );
  const outOfState = !stateRecord?.isInState;
  const labor = context.laborConfig
    ? calculateLaborQuote(
        bomQuantitiesToLaborInput(derived, {
          prevailingWage: quote.prevailingWage,
          perDiem: outOfState,
        }),
        {
          config: context.laborConfig,
          roles: context.laborRoles,
          timeEstimates: filterByProductStructure(
            context.laborTimeEstimates,
            quote.productCode,
            quote.structureType,
          ),
        },
        derived,
      )
    : null;

  const footings = calculateFootingQuote(
    {
      parkingSpaces: quote.parkingSpaces,
      productCode: quote.productCode,
      structureType: quote.structureType,
      footingType,
      spreadFootingDepth: quote.spreadFootingDepth ?? undefined,
    },
    derived,
    {
      config: context.footingConfig,
      prices: context.footingPrices,
      bomLines: context.footingBomLines,
      lengthLines: context.footingLengthLines,
      laborLines: context.footingLaborLines,
      equipmentLines: context.footingEquipmentLines,
      materialPrices: context.materialPrices,
      materialBomLines: context.materialBomLines,
      defaultWorkingDays: context.equipmentConfig?.maxDaysPerJob ?? 1,
      equipmentConfig: context.equipmentConfig,
      equipmentProducts: context.equipmentProducts,
      equipmentFleetSettings: context.equipmentFleetSettings,
      laborRoles: context.laborRoles,
    },
  );

  const equipment = context.equipmentConfig
    ? calculateEquipmentQuote(
        bomQuantitiesToEquipmentInput(derived),
        {
          config: context.equipmentConfig,
          products: context.equipmentProducts,
          fleetSettings: context.equipmentFleetSettings,
          timingEstimates: filterActiveEquipmentTimingEstimates(
            filterByProductStructure(
              context.equipmentTimingEstimates,
              quote.productCode,
              quote.structureType,
            ),
            context.equipmentProducts,
          ),
        },
        derived,
      )
    : null;

  return { material, labor, footings, equipment };
}

export async function calculateMaterialBreakdownForQuote(
  quote: QuoteForBreakdown,
): Promise<QuoteBreakdowns["material"]> {
  const { material } = await calculateQuoteBreakdownsForQuote(quote);
  return material;
}

type QuoteWithBuildingsForBreakdown = QuoteForBreakdown & {
  id: string;
  buildings: Array<
    QuoteForBreakdown & {
      id: string;
      footingType: string;
      spreadFootingDepth: number | null;
    }
  >;
};

function buildingToQuoteForBreakdown(
  building: QuoteWithBuildingsForBreakdown["buildings"][number],
  state?: string | null,
): QuoteForBreakdown {
  return {
    parkingSpaces: building.parkingSpaces,
    productCode: building.productCode,
    structureType: building.structureType,
    state,
    prevailingWage: building.prevailingWage,
    footingType: building.footingType,
    spreadFootingDepth: building.spreadFootingDepth,
  };
}

export async function calculateQuoteBreakdownsForBuildings(
  quote: QuoteWithBuildingsForBreakdown,
): Promise<Record<string, QuoteBreakdowns>> {
  const buildings =
    quote.buildings.length > 0
      ? quote.buildings
      : [
          {
            id: quote.id,
            parkingSpaces: quote.parkingSpaces,
            productCode: quote.productCode,
            structureType: quote.structureType,
            prevailingWage: quote.prevailingWage,
            footingType: quote.footingType ?? DEFAULT_QUOTE_FOOTING_TYPE,
            spreadFootingDepth: quote.spreadFootingDepth ?? null,
          },
        ];

  const entries = await Promise.all(
    buildings.map(async (building) => [
      building.id,
      await calculateQuoteBreakdownsForQuote(
        buildingToQuoteForBreakdown(building, quote.state),
      ),
    ]),
  );

  return Object.fromEntries(entries);
}
