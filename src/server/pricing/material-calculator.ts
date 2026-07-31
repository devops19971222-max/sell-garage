import type { MaterialBomLine, MaterialPrice } from "@prisma/client";
import type { MaterialQuantityRuleInput } from "@/constants/material-global-quantity-rules";
import { resolveMaterialBomLineQuantity } from "@/server/pricing/material-bom-quantity";
import {
  buildComponentCounts,
  resolveQuantityFromGlobalRule,
} from "@/server/pricing/material-global-quantity";
import type { BomDerivedQuantities } from "./bom-quantities";



export type MaterialCalculatorInput = {

  parkingSpaces: number;

  productCode: string;

  structureType: string;

  totalColumns: number;

  totalBeams: number;

  totalPurlins: number;

  totalSPurlins: number;

  totalBoltingPlates: number;

};



export type MaterialLineItem = {

  component: string;

  materialKey: string;

  quantity: number;

  lengthPerUnit: number;

  unit: string;

  unitPrice: number;

  weightLf: number;

  lineWeightLb: number;

  lineTotal: number;

  priceFound: boolean;

};



export type MaterialCalculationResult = {

  inputs: MaterialCalculatorInput;

  derived: BomDerivedQuantities;

  lineItems: MaterialLineItem[];

  materialSubtotalUsd: number;

  fabricationChargePercent: number;

  fabricationTotalUsd: number;

  materialTotalUsd: number;

  materialTotalWeightLb: number;

};



type PricingContext = {

  prices: MaterialPrice[];

  bomLines: MaterialBomLine[];

  globalRules?: MaterialQuantityRuleInput[];

  fabricationChargePercent?: number;

};



function round2(value: number) {

  return Number(value.toFixed(2));

}



function lookupPrice(

  prices: MaterialPrice[],

  productCode: string,

  structureType: string,

  materialKey: string,

) {

  return prices.find(

    (p) =>

      p.productCode === productCode &&

      p.type === structureType &&

      p.material.toLowerCase() === materialKey.trim().toLowerCase(),

  );

}



function resolveLineWeightLb(

  quantity: number,

  lengthPerUnit: number,

  unit: string,

  weightLf: number,

) {

  if (weightLf <= 0) return 0;

  if (unit === "LF") return quantity * lengthPerUnit * weightLf;

  return quantity * weightLf;

}



function lineQuantity(
  line: MaterialBomLine,
  derived: BomDerivedQuantities,
  globalRules: MaterialQuantityRuleInput[],
  componentCounts: Record<string, number>,
) {
  const fromRule = resolveQuantityFromGlobalRule(line.component, globalRules, componentCounts);
  if (fromRule !== null) return fromRule;

  return resolveMaterialBomLineQuantity(
    line.quantityDriver,
    line.quantityPerColumn,
    derived,
  );
}

export function calculateMaterialQuote(

  input: MaterialCalculatorInput,

  context: PricingContext,

  derived: BomDerivedQuantities,

): MaterialCalculationResult {

  const { prices, bomLines, globalRules = [], fabricationChargePercent = 0.3 } = context;

  const componentCounts = buildComponentCounts(derived, globalRules);



  const relevantLines = bomLines

    .filter(

      (line) =>

        line.productCode === input.productCode && line.structureType === input.structureType,

    )

    .sort((a, b) => a.sortOrder - b.sortOrder);



  const lineItems: MaterialLineItem[] = relevantLines.map((line) => {

    const quantity = lineQuantity(line, derived, globalRules, componentCounts);

    const lengthPerUnit = line.lengthLf;

    const priceRow = lookupPrice(

      prices,

      input.productCode,

      input.structureType,

      line.materialKey,

    );

    const unitPrice = priceRow?.priceUsd ?? 0;

    const weightLf = priceRow?.weightLf ?? 0;

    const unit = priceRow?.measure ?? (lengthPerUnit === 1 ? "QT" : "LF");

    const lineTotal = quantity * lengthPerUnit * unitPrice;

    const lineWeightLb = resolveLineWeightLb(quantity, lengthPerUnit, unit, weightLf);



    return {

      component: line.component,

      materialKey: line.materialKey,

      quantity: round2(quantity),

      lengthPerUnit: round2(lengthPerUnit),

      unit,

      unitPrice: round2(unitPrice),

      weightLf: round2(weightLf),

      lineWeightLb: round2(lineWeightLb),

      lineTotal: round2(lineTotal),

      priceFound: Boolean(priceRow),

    };

  });



  const materialSubtotalUsd = round2(lineItems.reduce((sum, item) => sum + item.lineTotal, 0));

  const fabricationTotalUsd = round2(materialSubtotalUsd * fabricationChargePercent);

  const materialTotalUsd = round2(materialSubtotalUsd + fabricationTotalUsd);

  const materialTotalWeightLb = round2(

    lineItems.reduce((sum, item) => sum + item.lineWeightLb, 0),

  );



  return {

    inputs: input,

    derived,

    lineItems,

    materialSubtotalUsd,

    fabricationChargePercent: round2(fabricationChargePercent),

    fabricationTotalUsd,

    materialTotalUsd,

    materialTotalWeightLb,

  };

}



export { deriveBomQuantitiesFromParkingSpaces, deriveColumnCountFromParkingSpaces } from "./bom-quantities";

