export type EquipmentFleetField = {
  key: "minUnits" | "maxUnits" | "workingHoursPerDay" | "hoursPerHolePerColumn";
  label: string;
  hint?: string;
  step: string;
};

export const FLEET_FIELD_META: Record<
  "minUnits" | "maxUnits" | "workingHoursPerDay" | "hoursPerHolePerColumn",
  EquipmentFleetField
> = {
  minUnits: { key: "minUnits", label: "Min units", hint: "Starting fleet count", step: "1" },
  maxUnits: { key: "maxUnits", label: "Max units", hint: "Maximum units on site", step: "1" },
  workingHoursPerDay: {
    key: "workingHoursPerDay",
    label: "Working hours per day",
    hint: "Billable hours per unit each day",
    step: "0.5",
  },
  hoursPerHolePerColumn: {
    key: "hoursPerHolePerColumn",
    label: "Hours per hole",
    hint: "Per column for helix pile timing",
    step: "0.01",
  },
};

export function fleetFieldsForProduct(product: string): EquipmentFleetField[] {
  const fields: EquipmentFleetField[] = [
    FLEET_FIELD_META.minUnits,
    FLEET_FIELD_META.maxUnits,
    FLEET_FIELD_META.workingHoursPerDay,
  ];

  if (product.trim() === "CostHelixPileExacator") {
    fields.push(FLEET_FIELD_META.hoursPerHolePerColumn);
  }

  return fields;
}

export function equipmentConfigToolbarDetail(
  fleetSettings: Array<{ product: string }>,
  displayName: (product: string) => string,
) {
  if (fleetSettings.length === 0) {
    return "Set job limits below. Add day or hour rates on the Rates tab to configure fleet constants.";
  }

  const names = fleetSettings.map((setting) => displayName(setting.product)).join(", ");
  return `${fleetSettings.length} active rental type${fleetSettings.length === 1 ? "" : "s"}: ${names}.`;
}
