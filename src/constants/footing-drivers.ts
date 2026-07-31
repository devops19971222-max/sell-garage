/** Quantity drivers from Full_BOM_v3 footing "Quantity (in Number)" section (col + 3). */
export const FOOTING_QUANTITY_DRIVERS = [
  "perColumn",
  "perWorkingDay",
  "hoursPerColumn",
] as const;

export type FootingQuantityDriver = (typeof FOOTING_QUANTITY_DRIVERS)[number];

export const FOOTING_QUANTITY_DRIVER_LABELS: Record<FootingQuantityDriver, string> = {
  perColumn: "PerColumn",
  perWorkingDay: "PerWorkingDay",
  hoursPerColumn: "Hours Per Column",
};

/** Value drivers from Full_BOM_v3 footing "Variables" section (col + 3). */
export const FOOTING_VALUE_DRIVERS = [
  "lfPerColumn",
  "sqftPerColumn",
  "hoursPerColumn",
] as const;

export type FootingValueDriver = (typeof FOOTING_VALUE_DRIVERS)[number];

export const FOOTING_VALUE_DRIVER_LABELS: Record<FootingValueDriver, string> = {
  lfPerColumn: "LF per Column",
  sqftPerColumn: "SqFt Per Column",
  hoursPerColumn: "Hours Per Column",
};

export const FOOTING_SERVICE_COMPONENTS = [
  "OneTimeDelivery",
  "ConcreteDelivery",
  "ExtraCharge",
  "ConcreteService",
] as const;
