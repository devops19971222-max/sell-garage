export const EQUIPMENT_TIMING_DRIVERS = {
  PerColumn: "totalColumns",
  PerBeam: "totalBeams",
  PerPurlin: "totalPurlins",
  PerSPurlin: "totalSPurlins",
  PerSTube: "totalSupportTubes",
} as const;

export type EquipmentTimingDriverKey = keyof typeof EQUIPMENT_TIMING_DRIVERS;

export const EQUIPMENT_DRIVER_KEYS = Object.keys(
  EQUIPMENT_TIMING_DRIVERS,
) as EquipmentTimingDriverKey[];

const INPUT_FIELD_TO_DRIVER: Record<string, EquipmentTimingDriverKey> = Object.fromEntries(
  Object.entries(EQUIPMENT_TIMING_DRIVERS).map(([driver, inputField]) => [inputField, driver]),
) as Record<string, EquipmentTimingDriverKey>;

const LEGACY_DRIVER_ALIASES: Record<string, EquipmentTimingDriverKey> = {
  PerSupporTube: "PerSTube",
  PerSupportTube: "PerSTube",
};

export function equipmentDriverKeyForInputField(inputField: string): string {
  const normalized = inputField.trim();
  if (normalized in INPUT_FIELD_TO_DRIVER) {
    return INPUT_FIELD_TO_DRIVER[normalized];
  }
  if (normalized in LEGACY_DRIVER_ALIASES) {
    return LEGACY_DRIVER_ALIASES[normalized];
  }
  if (normalized in EQUIPMENT_TIMING_DRIVERS) {
    return normalized;
  }
  return normalized;
}

export function equipmentInputFieldForDriverKey(driverKey: string): string {
  const normalized = driverKey.trim();
  if (normalized in EQUIPMENT_TIMING_DRIVERS) {
    return EQUIPMENT_TIMING_DRIVERS[normalized as EquipmentTimingDriverKey];
  }
  if (normalized in LEGACY_DRIVER_ALIASES) {
    return EQUIPMENT_TIMING_DRIVERS[LEGACY_DRIVER_ALIASES[normalized]];
  }
  return normalized;
}

export function equipmentDisplayLabelForInputField(inputField: string): string {
  const driverKey = equipmentDriverKeyForInputField(inputField);
  if (driverKey in EQUIPMENT_DRIVER_LABELS) {
    return EQUIPMENT_DRIVER_LABELS[driverKey as EquipmentTimingDriverKey];
  }
  return driverKey;
}

export const EQUIPMENT_DRIVER_LABELS: Record<EquipmentTimingDriverKey, string> = {
  PerColumn: "Per column",
  PerBeam: "Per beam",
  PerPurlin: "Per purlin",
  PerSPurlin: "Per S purlin",
  PerSTube: "Per support tube",
};
