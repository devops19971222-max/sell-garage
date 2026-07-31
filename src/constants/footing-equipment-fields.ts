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

/** Footing equipment labels from the workbook — excluded from Variables / Quantity tabs. */
export const FOOTING_EQUIPMENT_PRODUCTS = [
  "ExcavatorWithDrill",
  "XLExcavatorWithHelixA",
] as const;

export type FootingEquipmentProduct = (typeof FOOTING_EQUIPMENT_PRODUCTS)[number];

const FOOTING_EQUIPMENT_PRODUCT_SET = new Set<string>(FOOTING_EQUIPMENT_PRODUCTS);

export function isFootingEquipmentProduct(product: string) {
  return FOOTING_EQUIPMENT_PRODUCT_SET.has(product.trim());
}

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

export function buildFootingEquipmentFields(equipmentProductOptions: string[]): AdminField[] {
  return [
    ...CONTEXT_FIELDS,
    {
      key: "equipmentProduct",
      label: "Equipment product",
      type: "select",
      options: equipmentProductOptions,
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

export function prepareFootingEquipmentDefaults() {
  return {
    valueDriver: "hoursPerColumn" as const,
  };
}

export function nextFootingEquipmentSortOrder(rows: Array<{ sortOrder?: number | null }>) {
  if (rows.length === 0) return 0;
  return Math.max(...rows.map((row) => Number(row.sortOrder ?? 0))) + 1;
}
