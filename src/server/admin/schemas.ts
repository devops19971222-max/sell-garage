import { z } from "zod";

export { materialPriceSchema } from "@/server/admin/material-price.schema";

export const laborRoleSchema = z.object({
  role: z.string().min(1),
  rateUsd: z.number().nonnegative(),
  metric: z.string().min(1),
  sortOrder: z.number().int().optional(),
});

export const laborTimeEstimateSchema = z.object({
  productCode: z.string().min(1),
  structureType: z.string().min(1),
  itemKey: z.string().min(1),
  hoursPerUnit: z.number().nonnegative(),
  metric: z.string().min(1).optional(),
  sortOrder: z.number().int().optional(),
});

export const laborConfigSchema = z.object({
  minWorkers: z.number().int().positive().optional(),
  maxWorkers: z.number().int().positive().optional(),
  workingHoursPerDay: z.number().positive().optional(),
  supervisorHoursPerDay: z.number().nonnegative().optional(),
  pmHoursPerDay: z.number().nonnegative().optional(),
  maxDaysPerJob: z.number().int().positive().optional(),
  supervisorPerDiemUsd: z.number().nonnegative().optional(),
  supervisorPrevailingWageUsd: z.number().nonnegative().optional(),
});

export const footingProductSchema = z.object({
  product: z.string().min(1),
  priceUsd: z.number().nonnegative(),
  metric: z.string().min(1),
});

export const footingPriceSchema = z.object({
  footingType: z.string().min(1),
  productCode: z.string().min(1),
  structureType: z.string().min(1),
  material: z.string().min(1),
  structure: z.string().min(1),
  priceUsd: z.number().nonnegative(),
  weightLf: z.number().nonnegative().optional(),
  measure: z.string().min(1),
});

export const footingBomLineSchema = z.object({
  footingType: z.string().min(1),
  productCode: z.string().min(1),
  structureType: z.string().min(1),
  component: z.string().min(1),
  materialKey: z.string().min(1),
  quantityDriver: z.enum(["perColumn", "perWorkingDay", "hoursPerColumn"]).optional(),
  quantityPerColumn: z.number().nonnegative(),
  lengthLf: z.number().nonnegative().optional(),
  sortOrder: z.number().int().optional(),
  notes: z.string().optional().nullable(),
});

export const footingLengthLineSchema = z.object({
  footingType: z.string().min(1),
  productCode: z.string().min(1),
  structureType: z.string().min(1),
  component: z.string().min(1),
  materialKey: z.string().min(1),
  valueDriver: z.enum(["lfPerColumn", "sqftPerColumn", "hoursPerColumn"]).optional(),
  inputTarget: z.enum(["material", "labor"]).optional(),
  lengthLf: z.number().nonnegative(),
  sortOrder: z.number().int().optional(),
});

export const footingEquipmentLineSchema = z.object({
  footingType: z.string().min(1),
  productCode: z.string().min(1),
  structureType: z.string().min(1),
  hoursPerColumn: z.number().nonnegative(),
  valueDriver: z.enum(["lfPerColumn", "sqftPerColumn", "hoursPerColumn"]).optional(),
  equipmentProduct: z.string().min(1),
  sortOrder: z.number().int().optional(),
});

export const footingLaborLineSchema = z.object({
  footingType: z.string().min(1),
  productCode: z.string().min(1),
  structureType: z.string().min(1),
  hoursPerColumn: z.number().nonnegative(),
  valueDriver: z.enum(["lfPerColumn", "sqftPerColumn", "hoursPerColumn"]).optional(),
  laborRole: z.string().min(1),
  sortOrder: z.number().int().optional(),
});

export const footingConfigSchema = z.object({
  spreadFootingCostPerLf: z.number().nonnegative().optional(),
  defaultSpreadFootingDepth: z.number().positive().optional(),
});

export const equipmentProductSchema = z.object({
  product: z.string().trim().min(1),
  costUsd: z.number().nonnegative(),
  metric: z.string().trim().min(1),
});

export const equipmentTimingEstimateSchema = z.object({
  productCode: z.string().min(1),
  structureType: z.string().min(1),
  itemKey: z.string().min(1),
  inputField: z.string().min(1),
  equipmentProduct: z.string().min(1),
  hoursPerUnit: z.number().nonnegative(),
  sortOrder: z.number().int().optional(),
});

export const equipmentConfigSchema = z.object({
  maxDaysPerJob: z.number().int().positive().optional(),
});

export const equipmentFleetSettingSchema = z.object({
  product: z.string().trim().min(1),
  minUnits: z.number().int().positive(),
  maxUnits: z.number().int().positive(),
  workingHoursPerDay: z.number().positive(),
  hoursPerHolePerColumn: z.number().positive().nullable().optional(),
});

export const equipmentConstantsUpdateSchema = z.object({
  maxDaysPerJob: z.number().int().positive().optional(),
  fleetSettings: z.array(equipmentFleetSettingSchema).optional(),
});

export const materialConfigSchema = z.object({
  columnLength: z.number().positive().optional(),
  fullCantileverBeamLength: z.number().positive().optional(),
  semiCantileverBeamLength: z.number().positive().optional(),
  tSpanBeamLength: z.number().positive().optional(),
  purlinLength: z.number().positive().optional(),
  sPurlinLength: z.number().positive().optional(),
  tSpanPurlinsPerBeam: z.number().int().positive().optional(),
  cantileverPurlinsPerBeam: z.number().int().positive().optional(),
  fieldBoltsPerPurlin: z.number().int().positive().optional(),
  fabricationChargePercent: z.number().min(0).max(1).optional(),
});

export const materialBomLineSchema = z.object({
  productCode: z.string().min(1),
  structureType: z.string().min(1),
  component: z.string().min(1),
  materialKey: z.string().min(1),
  quantityDriver: z.enum(["column", "purlinBay", "purlin", "sPurlin"]).optional(),
  quantityPerColumn: z.number().nonnegative(),
  lengthLf: z.number().nonnegative(),
  sortOrder: z.number().int().optional(),
  notes: z.string().optional().nullable(),
});

export const materialQuantityRuleSchema = z.object({
  component: z.string().min(1),
  quantity: z.number().nonnegative(),
  perComponent: z.string().min(1),
  sortOrder: z.number().int().optional(),
});

export const materialQuantityRulesBulkSchema = z.object({
  rules: z.array(materialQuantityRuleSchema),
});

export const quoteConfigSchema = z.object({
  currency: z.string().min(3).max(3).optional(),
  marginPercent: z.number().min(0).max(0.99).optional(),
  sqFtPerParkingSpace: z.number().positive().optional(),
  costPerSqFtUsd: z.number().nonnegative().optional(),
  prevailingWageChargeUsd: z.number().nonnegative().optional(),
  perDiemChargeUsd: z.number().nonnegative().optional(),
  industryBenchmarkLow: z.number().nonnegative().optional(),
  industryBenchmarkHigh: z.number().nonnegative().optional(),
  highWindOrSnowBenchmark: z.number().nonnegative().optional(),
});
