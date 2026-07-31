import {
  DEFAULT_BUILDING_CLEAR_HEIGHT_FT,
  DEFAULT_BUILDING_FINISH,
  DEFAULT_BUILDING_TRIM,
  isPowderCoatingFinish,
} from "@/constants/building-appearance-fields";
import { buildingLabelForIndex } from "@/lib/building-label";
import { db } from "@/lib/db";
import { textOrUndefined } from "@/lib/text";
import type {
  BuildingQuoteInput,
  CreateQuoteInput,
  MultiBuildingQuoteCalculationResult,
} from "@/server/pricing/types";
import { quoteStatusUpdateData } from "@/server/quotes/quote-status";
import type { QuoteStatus } from "@prisma/client";

export {
  calculateMaterialBreakdownForQuote,
  calculateMultiBuildingQuoteFromDb,
  calculateQuoteBreakdownsForBuildings,
  calculateQuoteBreakdownsForQuote,
  calculateQuoteFromDb,
  loadPricingContext,
} from "@/server/quotes/quote-pricing.service";
export type {
  QuoteBreakdowns,
  QuoteForBreakdown,
} from "@/server/quotes/quote-pricing.service";

const quoteInclude = {
  buildings: { orderBy: { sortOrder: "asc" as const } },
  lineItems: true,
};

function generateReference() {
  const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `NS-${stamp}-${suffix}`;
}

export type QuoteListScope = "internal" | "portal" | "all";

const quoteListSelect = {
  id: true,
  reference: true,
  streetName: true,
  exteriorNumber: true,
  city: true,
  state: true,
  zipCode: true,
  customerName: true,
  telephone: true,
  email: true,
  productCode: true,
  structureType: true,
  parkingSpaces: true,
  sellingPriceUsd: true,
  status: true,
  createdAt: true,
  userId: true,
  user: {
    select: {
      name: true,
      email: true,
      blocked: true,
    },
  },
} as const;

function quoteListWhere(scope: QuoteListScope = "all") {
  if (scope === "internal") {
    return { userId: null };
  }
  if (scope === "portal") {
    return { userId: { not: null } };
  }
  return {};
}

export async function listQuotes(options?: { scope?: QuoteListScope }) {
  const scope = options?.scope ?? "all";

  return db.quote.findMany({
    where: quoteListWhere(scope),
    orderBy: { createdAt: "desc" },
    select: quoteListSelect,
  });
}

export async function getQuote(id: string) {
  return db.quote.findUnique({ where: { id }, include: quoteInclude });
}

export const getQuoteById = getQuote;

function summarizeBuildings(buildings: BuildingQuoteInput[]) {
  const totalParkingSpaces = buildings.reduce((sum, building) => sum + building.parkingSpaces, 0);
  const productCodes = [...new Set(buildings.map((building) => building.productCode))];
  const structureTypes = [...new Set(buildings.map((building) => building.structureType))];
  const firstBuilding = buildings[0];

  return {
    productCode: productCodes.length === 1 ? productCodes[0] : "Multiple",
    structureType: structureTypes.length === 1 ? structureTypes[0] : "Multiple",
    parkingSpaces: totalParkingSpaces,
    solarOrNonSolar: firstBuilding.solarOrNonSolar,
    solarPanelSelected: firstBuilding.solarPanelSelected,
    solarPanelWidthIn: firstBuilding.solarPanelWidthIn,
    solarPanelLengthIn: firstBuilding.solarPanelLengthIn,
    prevailingWage: buildings.some((building) => building.prevailingWage),
    footingType: firstBuilding.footingType,
    spreadFootingDepth: firstBuilding.spreadFootingDepth,
  };
}

function omitUndefined<T extends Record<string, unknown>>(value: T) {
  return Object.fromEntries(
    Object.entries(value).filter(([, entry]) => entry !== undefined),
  ) as T;
}

export async function createQuote(
  input: CreateQuoteInput,
  calculation: MultiBuildingQuoteCalculationResult,
  options?: { userId?: string },
) {
  const reference = generateReference();
  const summary = summarizeBuildings(input.buildings);
  const aggregate = calculation.aggregate;

  return db.$transaction(async (tx) => {
    const quote = await tx.quote.create({
      data: omitUndefined({
        reference,
        projectName: input.projectName,
        streetName: input.streetName,
        exteriorNumber: input.exteriorNumber,
        city: input.city,
        state: input.state,
        zipCode: input.zipCode,
        deliveryReference: textOrUndefined(input.deliveryReference),
        deliveryOther: textOrUndefined(input.deliveryOther),
        deliveredOnSite: input.deliveredOnSite ?? false,
        installedOnSite: input.installedOnSite ?? false,
        customerName: input.customerName,
        customerCompany: input.customerCompany,
        customerAddress: input.customerAddress,
        customerCity: input.customerCity,
        customerState: input.customerState,
        customerZipCode: input.customerZipCode,
        customerInteriorNumber: textOrUndefined(input.customerInteriorNumber),
        telephone: input.telephone,
        email: input.email,
        userId: options?.userId,
        productCode: summary.productCode,
        structureType: summary.structureType,
        parkingSpaces: summary.parkingSpaces,
        solarOrNonSolar: summary.solarOrNonSolar,
        solarPanelSelected: summary.solarPanelSelected,
        solarPanelWidthIn: summary.solarPanelWidthIn,
        solarPanelLengthIn: summary.solarPanelLengthIn,
        prevailingWage: summary.prevailingWage,
        footingType: summary.footingType,
        spreadFootingDepth: summary.spreadFootingDepth,
        totalSqFt: aggregate.totalSqFt,
        materialTotalUsd: aggregate.materialTotalUsd,
        laborTotalUsd: aggregate.laborTotalUsd,
        footingsTotalUsd: aggregate.footingsTotalUsd,
        equipmentTotalUsd: aggregate.equipmentTotalUsd,
        subtotalUsd: aggregate.subtotalUsd,
        sellingPriceUsd: aggregate.sellingPriceUsd,
        buildings: {
          create: input.buildings.map((building, index) => {
            const buildingCalculation = calculation.buildings[index];

            return omitUndefined({
              label: buildingLabelForIndex(index),
              sortOrder: index,
              productCode: building.productCode,
              structureType: building.structureType,
              parkingSpaces: building.parkingSpaces,
              solarOrNonSolar: building.solarOrNonSolar,
              solarPanelSelected: building.solarPanelSelected,
              solarPanelWidthIn: building.solarPanelWidthIn,
              solarPanelLengthIn: building.solarPanelLengthIn,
              prevailingWage: building.prevailingWage,
              footingType: building.footingType,
              spreadFootingDepth: building.spreadFootingDepth,
              finish: building.finish ?? DEFAULT_BUILDING_FINISH,
              color: isPowderCoatingFinish(building.finish ?? DEFAULT_BUILDING_FINISH)
                ? (building.color ?? "NA")
                : null,
              trim: building.trim ?? DEFAULT_BUILDING_TRIM,
              angleDegrees: building.angleDegrees ?? null,
              clearHeightFt: building.clearHeightFt ?? DEFAULT_BUILDING_CLEAR_HEIGHT_FT,
              totalSqFt: buildingCalculation.totalSqFt,
              materialTotalUsd: buildingCalculation.materialTotalUsd,
              laborTotalUsd: buildingCalculation.laborTotalUsd,
              footingsTotalUsd: buildingCalculation.footingsTotalUsd,
              equipmentTotalUsd: buildingCalculation.equipmentTotalUsd,
              subtotalUsd: buildingCalculation.subtotalUsd,
              sellingPriceUsd: buildingCalculation.sellingPriceUsd,
            });
          }),
        },
      }),
      include: { buildings: { orderBy: { sortOrder: "asc" } } },
    });

    const lineItems = quote.buildings.flatMap((building, index) => {
      const buildingCalculation = calculation.buildings[index];
      return buildingCalculation.lineItems.map((item) => ({
        quoteId: quote.id,
        buildingId: building.id,
        category: item.category,
        description: item.description,
        quantity: item.quantity,
        unit: item.unit,
        unitPrice: item.unitPrice,
        lineTotal: item.lineTotal,
      }));
    });

    if (lineItems.length > 0) {
      await tx.quoteLineItem.createMany({ data: lineItems });
    }

    return tx.quote.findUniqueOrThrow({
      where: { id: quote.id },
      include: quoteInclude,
    });
  });
}

export async function updateQuoteStatus(id: string, status: QuoteStatus) {
  const current = await db.quote.findUnique({
    where: { id },
    select: { status: true, acceptedAt: true },
  });

  if (!current) {
    throw new Error("Quote not found");
  }

  return db.quote.update({
    where: { id },
    data: quoteStatusUpdateData(status, current),
    include: { lineItems: true },
  });
}

export async function deleteQuote(id: string) {
  const existing = await db.quote.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!existing) {
    throw new Error("Quote not found");
  }

  return db.$transaction(async (tx) => {
    await tx.quoteLineItem.deleteMany({ where: { quoteId: id } });
    return tx.quote.delete({ where: { id } });
  });
}
