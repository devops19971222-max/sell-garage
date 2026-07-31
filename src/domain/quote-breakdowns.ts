import type { EquipmentCalculationResult } from "@/server/pricing/equipment-calculator";
import type { FootingCalculationResult } from "@/server/pricing/footing-calculator";
import type { LaborCalculationResult } from "@/server/pricing/labor-calculator";
import type { MaterialCalculationResult } from "@/server/pricing/material-calculator";

export type QuoteForBreakdown = {
  parkingSpaces: number;
  productCode: string;
  structureType: string;
  state?: string | null;
  prevailingWage: boolean;
  footingType?: string | null;
  spreadFootingDepth?: number | null;
};

export type QuoteBreakdowns = {
  material: MaterialCalculationResult;
  labor: LaborCalculationResult | null;
  footings: FootingCalculationResult;
  equipment: EquipmentCalculationResult | null;
};
