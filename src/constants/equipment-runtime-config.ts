export type EquipmentFleetConfig = {
  workingHoursPerDay: number;
  minUnits: number;
  maxUnits: number;
};

/** Helix pile uses dedicated product rows, not timing-estimate equipment names. */
export const HELIX_DAILY_RATE_PRODUCT = "CostHelixPileExacator";
export const HELIX_TRANSPORT_PRODUCT = "HelixPileExTransport";
export const HELIX_SECTION_KEY = "__helix__";
export const HELIX_DISPLAY_NAME = "Helix pile excavator";

/** Footing-context rental products — priced via footing BOM hours, not structure timing. */
export const FOOTING_ONLY_EQUIPMENT_PRODUCTS = new Set([
  "excavatorwithdrill",
  "xlexcavatorwithhelixa",
]);

export const DEFAULT_TRANSPORT_PRODUCT = "GeneralTransportation";

export const DEFAULT_FLEET_CONFIG: EquipmentFleetConfig = {
  workingHoursPerDay: 6,
  minUnits: 1,
  maxUnits: 8,
};
