import type {
  FootingBomLine,
  FootingConfig,
  FootingLengthLine,
  FootingPrice,
  MaterialBomLine,
  MaterialPrice,
} from "@prisma/client";
import { round2 } from "./footing-math";
import {
  buildLineItemFromBomLine,
  prependInsertedColumnLine,
  resolveSpreadDepth,
} from "./footing-line-item-builders";
import type {
  FootingCalculatorInput,
  FootingDerivedQuantities,
  FootingLineItem,
} from "./footing-types";

export function buildFootingMaterialLineItems(params: {
  input: FootingCalculatorInput;
  totalColumns: number;
  parkingSpaces: number;
  workingDays: number;
  config: FootingConfig;
  prices: FootingPrice[];
  bomLines: FootingBomLine[];
  lengthLines: FootingLengthLine[];
  materialPrices: MaterialPrice[];
  materialBomLines: MaterialBomLine[];
}): { lineItems: FootingLineItem[]; footingDerived: FootingDerivedQuantities } {
  const {
    input,
    totalColumns,
    parkingSpaces,
    workingDays,
    config,
    prices,
    bomLines,
    lengthLines,
    materialPrices,
    materialBomLines,
  } = params;

  const relevantLengthLines = lengthLines
    .filter(
      (line) =>
        line.footingType === input.footingType &&
        line.productCode === input.productCode &&
        line.structureType === input.structureType,
    )
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const relevantBomLines = bomLines
    .filter(
      (line) =>
        line.footingType === input.footingType &&
        line.productCode === input.productCode &&
        line.structureType === input.structureType,
    )
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const spreadDepth = resolveSpreadDepth(
    relevantLengthLines,
    input.spreadFootingDepth ?? config.defaultSpreadFootingDepth,
  );

  const lineItems: FootingLineItem[] = [];
  const footingDerived: FootingDerivedQuantities = {
    parkingSpaces,
    totalColumns,
    anchorBolts: 0,
    footingPlates: 0,
    helixColumns: 0,
  };

  for (const bomLine of relevantBomLines) {
    const component = bomLine.component.trim();
    const lineItem = buildLineItemFromBomLine({
      bomLine,
      totalColumns,
      workingDays,
      spreadDepth,
      relevantLengthLines,
      prices,
      input,
      config,
    });

    if (!lineItem) continue;

    if (component === "AnchorBolts") footingDerived.anchorBolts += lineItem.quantity;
    else if (component === "BasePlate" || component === "Plate" || component === "FootingPlate") {
      footingDerived.footingPlates += lineItem.quantity;
    } else if (component === "HelixPile" || component === "HelixColumns") {
      footingDerived.helixColumns += lineItem.quantity;
    }

    lineItems.push(lineItem);
  }

  prependInsertedColumnLine({
    lineItems,
    input,
    totalColumns,
    relevantLengthLines,
    materialPrices,
    materialBomLines,
  });

  footingDerived.anchorBolts = round2(footingDerived.anchorBolts);
  footingDerived.footingPlates = round2(footingDerived.footingPlates);
  footingDerived.helixColumns = round2(footingDerived.helixColumns);

  return { lineItems, footingDerived };
}
