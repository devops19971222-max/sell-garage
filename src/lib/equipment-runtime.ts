import {
  DEFAULT_FLEET_CONFIG,
  DEFAULT_TRANSPORT_PRODUCT,
  FOOTING_ONLY_EQUIPMENT_PRODUCTS,
  HELIX_DAILY_RATE_PRODUCT,
  type EquipmentFleetConfig,
} from "@/constants/equipment-runtime-config";
import type { EquipmentFleetSettingRecord } from "@/domain/equipment-fleet";

function normalizeProductKey(product: string) {
  return product.trim().toLowerCase();
}

export function isFootingOnlyEquipmentProduct(product: string) {
  return FOOTING_ONLY_EQUIPMENT_PRODUCTS.has(normalizeProductKey(product));
}

export function resolveFleetConfig(
  equipmentProduct: string,
  fleetSettings: Map<string, EquipmentFleetSettingRecord>,
): EquipmentFleetConfig {
  const setting = fleetSettings.get(equipmentProduct.trim());
  if (!setting) {
    return DEFAULT_FLEET_CONFIG;
  }

  return {
    workingHoursPerDay: setting.workingHoursPerDay,
    minUnits: setting.minUnits,
    maxUnits: setting.maxUnits,
  };
}

export function resolveHelixHoursPerColumn(
  fleetSettings: Map<string, EquipmentFleetSettingRecord>,
): number {
  return fleetSettings.get(HELIX_DAILY_RATE_PRODUCT)?.hoursPerHolePerColumn ?? 0.5;
}

export function resolveTransportProduct(equipmentProduct: string): string {
  void equipmentProduct;
  return DEFAULT_TRANSPORT_PRODUCT;
}

export function displayNameForEquipmentProduct(equipmentProduct: string): string {
  const key = normalizeProductKey(equipmentProduct);
  if (key === "scisor lift") return "Scissor lift";
  if (key === "telehandler") return "Telehandler";
  if (key === "excavatorwithdrill") return "Excavator with drill";
  if (key === "xlexcavatorwithhelixa") return "XL excavator with helix";
  return equipmentProduct.trim();
}
