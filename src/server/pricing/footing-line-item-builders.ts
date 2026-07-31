import type {
  FootingBomLine,
  FootingConfig,
  FootingLengthLine,
  FootingPrice,
  MaterialBomLine,
  MaterialPrice,
} from "@prisma/client";
import { findFootingLengthLine, footingPriceMaterialKeys } from "@/constants/footing-bom-fields";
import {
  defaultLineTypeForComponent,
  measureForValueDriver,
  normalizeFootingValueDriver,
} from "@/lib/footing-drivers";
import { resolveFootingBomQuantity } from "./footing-bom-quantity";
import { lineTotalForMeasure, round2 } from "./footing-math";
import type { FootingCalculatorInput, FootingLineItem } from "./footing-types";

export function lookupFootingPrice(
  prices: FootingPrice[],
  materialKey: string,
  productCode: string,
  structureType: string,
  footingType: string,
  component?: string,
) {
  const score = (row: FootingPrice) => {
    let value = 0;
    if (row.footingType === footingType) value += 8;
    else if (row.footingType === "*") value += 4;
    if (row.productCode === productCode) value += 4;
    else if (row.productCode === "*") value += 2;
    if (row.structureType === structureType) value += 2;
    else if (row.structureType === "*") value += 1;
    return value;
  };

  let best: FootingPrice | undefined;
  let bestScore = -1;

  for (const key of footingPriceMaterialKeys(materialKey, component)) {
    const normalized = key.toLowerCase();
    const candidates = prices.filter((p) => p.material.toLowerCase() === normalized);

    for (const row of candidates) {
      const rowScore = score(row);
      if (rowScore > bestScore) {
        bestScore = rowScore;
        best = row;
      }
    }
  }

  return best;
}

export function lookupMaterialColumnPrice(
  prices: MaterialPrice[],
  productCode: string,
  structureType: string,
) {
  return prices.find(
    (p) =>
      p.productCode === productCode &&
      p.type === structureType &&
      p.material.toLowerCase() === "column",
  );
}

export function buildLineItem(params: {
  component: string;
  materialKey: string;
  quantity: number;
  lengthPerUnit: number;
  unit: string;
  unitPrice: number;
  priceFound: boolean;
}): FootingLineItem {
  const lineTotal = lineTotalForMeasure(
    params.quantity,
    params.lengthPerUnit,
    params.unitPrice,
    params.unit,
  );

  return {
    component: params.component,
    materialKey: params.materialKey,
    quantity: round2(params.quantity),
    lengthPerUnit: round2(params.lengthPerUnit),
    unit: params.unit,
    unitPrice: round2(params.unitPrice),
    lineTotal: round2(lineTotal),
    priceFound: params.priceFound,
  };
}

export function buildColumnLineItem(params: {
  totalColumns: number;
  lengthPerColumn: number;
  materialPrice: MaterialPrice | undefined;
}): FootingLineItem {
  const unitPrice = params.materialPrice?.priceUsd ?? 0;
  const unit = params.materialPrice?.measure ?? "LF";

  return buildLineItem({
    component: "Column",
    materialKey: "Column",
    quantity: params.totalColumns,
    lengthPerUnit: params.lengthPerColumn,
    unit,
    unitPrice,
    priceFound: Boolean(params.materialPrice),
  });
}

export function buildSpreadFootingLineItem(params: {
  totalColumns: number;
  spreadDepth: number;
  prices: FootingPrice[];
  input: FootingCalculatorInput;
  config: FootingConfig;
}): FootingLineItem {
  const priceRow = lookupFootingPrice(
    params.prices,
    "SpreadFooting",
    params.input.productCode,
    params.input.structureType,
    params.input.footingType,
  );
  const unitPrice = priceRow?.priceUsd ?? params.config.spreadFootingCostPerLf;

  return buildLineItem({
    component: "Spread Footing",
    materialKey: "SpreadFooting",
    quantity: params.totalColumns,
    lengthPerUnit: params.spreadDepth,
    unit: "LF",
    unitPrice,
    priceFound: Boolean(priceRow),
  });
}

export function resolveSpreadDepth(
  relevantLengthLines: FootingLengthLine[],
  spreadFootingDepth: number,
) {
  return (
    relevantLengthLines.find((entry) => entry.component === "SpreadFootingDeepth")?.lengthLf ??
    spreadFootingDepth
  );
}

export function resolveLengthPerUnit(params: {
  bomLine: FootingBomLine;
  relevantLengthLines: FootingLengthLine[];
  spreadDepth: number;
  priceMeasure: string;
}): number {
  const component = params.bomLine.component.trim();
  const lengthLine = findFootingLengthLine(params.relevantLengthLines, component);

  if (component === "SpreadFootingDeepth") {
    return params.spreadDepth;
  }

  if (lengthLine) {
    return lengthLine.lengthLf;
  }

  const measureUpper = params.priceMeasure.toUpperCase();
  if (measureUpper === "QTY" || measureUpper === "QT") {
    return 1;
  }

  return params.bomLine.lengthLf ?? 1;
}

export function buildLineItemFromBomLine(params: {
  bomLine: FootingBomLine;
  totalColumns: number;
  workingDays: number;
  spreadDepth: number;
  relevantLengthLines: FootingLengthLine[];
  prices: FootingPrice[];
  input: FootingCalculatorInput;
  config: FootingConfig;
}): FootingLineItem | null {
  const {
    bomLine,
    totalColumns,
    workingDays,
    spreadDepth,
    relevantLengthLines,
    prices,
    input,
    config,
  } = params;

  const lineType = defaultLineTypeForComponent(bomLine.component);
  const component = bomLine.component.trim();
  if (component === "Spread Footing") {
    return buildSpreadFootingLineItem({
      totalColumns,
      spreadDepth,
      prices,
      input,
      config,
    });
  }

  const priceRow = lookupFootingPrice(
    prices,
    bomLine.materialKey,
    input.productCode,
    input.structureType,
    input.footingType,
    component,
  );
  const unitPrice = priceRow?.priceUsd ?? 0;
  const lengthLine = findFootingLengthLine(relevantLengthLines, component);
  const valueDriver = normalizeFootingValueDriver(lengthLine?.valueDriver);
  const defaultMeasure =
    lineType === "service" ? "QTY" : measureForValueDriver(valueDriver);
  const unit = priceRow?.measure ?? defaultMeasure;

  const quantity = resolveFootingBomQuantity(bomLine.quantityDriver, bomLine.quantityPerColumn, {
    totalColumns,
    workingDays,
  });

  const lengthPerUnit = resolveLengthPerUnit({
    bomLine,
    relevantLengthLines,
    spreadDepth,
    priceMeasure: unit,
  });

  return buildLineItem({
    component,
    materialKey: bomLine.materialKey,
    quantity,
    lengthPerUnit,
    unit,
    unitPrice,
    priceFound: Boolean(priceRow),
  });
}

export function prependInsertedColumnLine(params: {
  lineItems: FootingLineItem[];
  input: FootingCalculatorInput;
  totalColumns: number;
  relevantLengthLines: FootingLengthLine[];
  materialPrices: MaterialPrice[];
  materialBomLines: MaterialBomLine[];
}): void {
  const { lineItems, input, totalColumns, relevantLengthLines, materialPrices, materialBomLines } =
    params;

  if (input.footingType !== "Inserted") return;

  let columnLineAdded = false;

  const columnVariable = relevantLengthLines.find((line) => line.component === "ColumnHeight");
  const materialPrice = lookupMaterialColumnPrice(
    materialPrices,
    input.productCode,
    input.structureType,
  );

  if (columnVariable && materialPrice) {
    lineItems.unshift(
      buildColumnLineItem({
        totalColumns,
        lengthPerColumn: columnVariable.lengthLf,
        materialPrice,
      }),
    );
    columnLineAdded = true;
  }

  if (
    !columnLineAdded &&
    !relevantLengthLines.some((line) => line.component === "ColumnHeight")
  ) {
    const columnBom = materialBomLines.find(
      (line) =>
        line.productCode === input.productCode &&
        line.structureType === input.structureType &&
        line.component === "Column",
    );
    const fallbackPrice = lookupMaterialColumnPrice(
      materialPrices,
      input.productCode,
      input.structureType,
    );

    if (columnBom && fallbackPrice) {
      lineItems.unshift(
        buildColumnLineItem({
          totalColumns: totalColumns * columnBom.quantityPerColumn,
          lengthPerColumn: columnBom.lengthLf,
          materialPrice: fallbackPrice,
        }),
      );
    }
  }
}
