import type { BomDerivedQuantities } from "./bom-quantities";
import type { EquipmentHourLine, EquipmentSectionResult } from "./equipment-calculator";

export const FOOTING_TYPES = [
  "Inserted",
  "AnchorBolts",
  "Spread Footing",
  "HelixPile",
] as const;

export type FootingType = (typeof FOOTING_TYPES)[number];

export type FootingCalculatorInput = {
  parkingSpaces: number;
  productCode: string;
  structureType: string;
  footingType: string;
  spreadFootingDepth?: number;
  workingDays?: number;
};

export type FootingLineItem = {
  component: string;
  materialKey: string;
  quantity: number;
  lengthPerUnit: number;
  unit: string;
  unitPrice: number;
  lineTotal: number;
  priceFound: boolean;
};

export type FootingDerivedQuantities = {
  parkingSpaces: number;
  totalColumns: number;
  anchorBolts: number;
  footingPlates: number;
  helixColumns: number;
};

export type FootingCalculationResult = {
  inputs: FootingCalculatorInput;
  derived: BomDerivedQuantities;
  footingDerived: FootingDerivedQuantities;
  lineItems: FootingLineItem[];
  laborLineItems: FootingLineItem[];
  equipmentHourLines: EquipmentHourLine[];
  equipmentSections: EquipmentSectionResult[];
  materialTotalUsd: number;
  laborTotalUsd: number;
  equipmentTotalUsd: number;
  workingDays: number;
  footingsTotalUsd: number;
};
