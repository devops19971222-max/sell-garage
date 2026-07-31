import type { BomDerivedQuantities } from "./bom-quantities";

export type EquipmentQuantityInput = {
  totalColumns: number;
  totalBeams: number;
  totalPurlins: number;
  totalSPurlins: number;
  totalSupportTubes: number;
};

export type EquipmentCalculatorInput = EquipmentQuantityInput;

export type EquipmentHourLine = {
  itemKey: string;
  label: string;
  quantity: number;
  hoursPerUnit: number;
  hours: number;
  equipmentProduct: string;
};

export type EquipmentSectionResult = {
  equipmentProduct: string;
  category: string;
  totalHours: number;
  daysNeeded: number;
  billableDays: number;
  workingHoursPerDay: number;
  unitCount: number;
  rentalCostUsd: number;
  transportCostUsd: number;
  totalCostUsd: number;
  lineItems: Array<{
    description: string;
    quantity: number;
    unit: string;
    unitPrice: number;
    lineTotal: number;
  }>;
};

export type EquipmentCalculationResult = {
  derived: BomDerivedQuantities;
  inputs: EquipmentCalculatorInput;
  maxDaysPerJob: number;
  hourBreakdown: EquipmentHourLine[];
  sections: EquipmentSectionResult[];
  totalEquipmentCost: number;
  lineItems: Array<{
    category: string;
    description: string;
    quantity: number;
    unit: string;
    unitPrice: number;
    lineTotal: number;
  }>;
};
