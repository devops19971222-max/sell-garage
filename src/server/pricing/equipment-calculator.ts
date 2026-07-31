import {
  HELIX_DAILY_RATE_PRODUCT,
  HELIX_DISPLAY_NAME,
  HELIX_SECTION_KEY,
  HELIX_TRANSPORT_PRODUCT,
} from "@/constants/equipment-runtime-config";
import {
  displayNameForEquipmentProduct,
  resolveFleetConfig,
  resolveHelixHoursPerColumn,
  resolveTransportProduct,
} from "@/lib/equipment-runtime";
import type { EquipmentFleetSettingRecord } from "@/domain/equipment-fleet";
import { fleetSettingsByProduct } from "@/server/admin/equipment-fleet-settings";
import type {
  EquipmentConfig,
  EquipmentProduct,
  EquipmentTimingEstimate,
} from "@prisma/client";
import {
  hasProductRate,
  productCost,
  resolveRentalRate,
} from "@/server/pricing/equipment-rates";
import type { BomDerivedQuantities } from "./bom-quantities";
import { buildHourBreakdown, recipeEquipmentProducts } from "./equipment-hour-lines";
import { round2, sumHoursForEquipment } from "./equipment-math";
import { buildRentalSection } from "./equipment-sections";
import type {
  EquipmentCalculationResult,
  EquipmentCalculatorInput,
  EquipmentHourLine,
  EquipmentSectionResult,
} from "./equipment-types";

export type {
  EquipmentQuantityInput,
  EquipmentCalculatorInput,
  EquipmentHourLine,
  EquipmentSectionResult,
  EquipmentCalculationResult,
} from "./equipment-types";

type PricingContext = {
  config: EquipmentConfig;
  products: EquipmentProduct[];
  fleetSettings: EquipmentFleetSettingRecord[];
  timingEstimates: EquipmentTimingEstimate[];
};

export function calculateFootingEquipmentSections(
  footingHourLines: EquipmentHourLine[],
  context: {
    config: EquipmentConfig;
    products: EquipmentProduct[];
    fleetSettings: EquipmentFleetSettingRecord[];
  },
): EquipmentSectionResult[] {
  const { config, products, fleetSettings } = context;
  const fleetByProduct = fleetSettingsByProduct(fleetSettings);
  const sections: EquipmentSectionResult[] = [];

  for (const equipmentProduct of recipeEquipmentProducts([], footingHourLines)) {
    const category = displayNameForEquipmentProduct(equipmentProduct);
    const fleet = resolveFleetConfig(equipmentProduct, fleetByProduct);
    const rentalRate = resolveRentalRate(products, equipmentProduct);
    const section = buildRentalSection({
      equipmentProduct,
      category,
      totalHours: sumHoursForEquipment(footingHourLines, equipmentProduct),
      workingHoursPerDay: fleet.workingHoursPerDay,
      minUnits: fleet.minUnits,
      maxUnits: fleet.maxUnits,
      maxDaysPerJob: config.maxDaysPerJob,
      rentalRateUsd: rentalRate?.rateUsd ?? 0,
      rentalMetric: rentalRate?.metric ?? "day",
      transportRateUsd: productCost(products, resolveTransportProduct(equipmentProduct), "one time"),
    });

    if (section) sections.push(section);
  }

  return sections;
}

export function calculateEquipmentQuote(
  input: EquipmentCalculatorInput,
  context: PricingContext,
  derived: BomDerivedQuantities,
): EquipmentCalculationResult {
  const { config, products, fleetSettings, timingEstimates } = context;
  const fleetByProduct = fleetSettingsByProduct(fleetSettings);
  const hourBreakdown = buildHourBreakdown(input, timingEstimates);

  const sections: EquipmentSectionResult[] = [];

  for (const equipmentProduct of recipeEquipmentProducts(timingEstimates)) {
    const category = displayNameForEquipmentProduct(equipmentProduct);
    const fleet = resolveFleetConfig(equipmentProduct, fleetByProduct);
    const rentalRate = resolveRentalRate(products, equipmentProduct);
    const section = buildRentalSection({
      equipmentProduct,
      category,
      totalHours: sumHoursForEquipment(hourBreakdown, equipmentProduct),
      workingHoursPerDay: fleet.workingHoursPerDay,
      minUnits: fleet.minUnits,
      maxUnits: fleet.maxUnits,
      maxDaysPerJob: config.maxDaysPerJob,
      rentalRateUsd: rentalRate?.rateUsd ?? 0,
      rentalMetric: rentalRate?.metric ?? "day",
      transportRateUsd: productCost(products, resolveTransportProduct(equipmentProduct), "one time"),
    });

    if (section) sections.push(section);
  }

  const helixFleet = fleetByProduct.get(HELIX_DAILY_RATE_PRODUCT);
  const helixHours = input.totalColumns * resolveHelixHoursPerColumn(fleetByProduct);
  if (
    helixHours > 0 &&
    helixFleet &&
    hasProductRate(products, HELIX_DAILY_RATE_PRODUCT, "day")
  ) {
    const helixSection = buildRentalSection({
      equipmentProduct: HELIX_SECTION_KEY,
      category: HELIX_DISPLAY_NAME,
      totalHours: helixHours,
      workingHoursPerDay: helixFleet.workingHoursPerDay,
      minUnits: helixFleet.minUnits,
      maxUnits: helixFleet.maxUnits,
      maxDaysPerJob: config.maxDaysPerJob,
      rentalRateUsd: productCost(products, HELIX_DAILY_RATE_PRODUCT, "day"),
      rentalMetric: "day",
      transportRateUsd: productCost(products, HELIX_TRANSPORT_PRODUCT, "one time"),
    });

    if (helixSection) sections.push(helixSection);
  }

  const totalEquipmentCost = sections.reduce((sum, section) => sum + section.totalCostUsd, 0);

  const lineItems = sections.flatMap((section) =>
    section.lineItems.map((item) => ({
      category: section.category,
      ...item,
    })),
  );

  return {
    derived,
    inputs: input,
    maxDaysPerJob: config.maxDaysPerJob,
    hourBreakdown: hourBreakdown.map((line) => ({
      ...line,
      hours: round2(line.hours),
      hoursPerUnit: round2(line.hoursPerUnit),
    })),
    sections,
    totalEquipmentCost: round2(totalEquipmentCost),
    lineItems,
  };
}
