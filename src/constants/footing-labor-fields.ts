import type { AdminField } from "@/domain/admin-field";
import {
  FOOTING_VALUE_DRIVER_LABELS,
  FOOTING_VALUE_DRIVERS,
} from "@/constants/footing-drivers";
import {
  FOOTING_PRODUCT_CODES,
  FOOTING_STRUCTURE_TYPES,
  FOOTING_TYPES,
} from "@/constants/footing-price-fields";

export const DEFAULT_FOOTING_LABOR_ROLE = "Field Worker";

const CONTEXT_FIELDS: AdminField[] = [
  {
    key: "footingType",
    label: "Footing type",
    type: "select",
    options: [...FOOTING_TYPES],
    allowAddNew: true,
  },
  {
    key: "productCode",
    label: "Product",
    type: "select",
    options: FOOTING_PRODUCT_CODES.filter((code) => code !== "*"),
    allowAddNew: true,
  },
  {
    key: "structureType",
    label: "Structure type",
    type: "select",
    options: FOOTING_STRUCTURE_TYPES.filter((type) => type !== "*"),
    allowAddNew: true,
  },
];

export function buildFootingLaborFields(laborRoleOptions: string[]): AdminField[] {
  return [
    ...CONTEXT_FIELDS,
    {
      key: "laborRole",
      label: "Labor role",
      type: "select",
      options: laborRoleOptions,
      includeRowOptions: false,
      allowAddNew: false,
    },
    {
      key: "hoursPerColumn",
      label: "Hours per column",
      type: "number",
    },
    {
      key: "valueDriver",
      label: "Driver",
      type: "select",
      options: [...FOOTING_VALUE_DRIVERS].filter((driver) => driver === "hoursPerColumn"),
      optionLabels: { ...FOOTING_VALUE_DRIVER_LABELS },
    },
  ];
}

export function prepareFootingLaborDefaults() {
  return {
    laborRole: DEFAULT_FOOTING_LABOR_ROLE,
    valueDriver: "hoursPerColumn" as const,
  };
}

export function nextFootingLaborSortOrder(rows: Array<{ sortOrder?: number | null }>) {
  if (rows.length === 0) return 0;
  return Math.max(...rows.map((row) => Number(row.sortOrder ?? 0))) + 1;
}
