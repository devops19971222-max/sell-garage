import type { AdminField } from "@/domain/admin-field";
import { FOOTING_EQUIPMENT_PRODUCTS } from "@/constants/footing-equipment-fields";
import {
  FOOTING_QUANTITY_DRIVER_LABELS,
  FOOTING_QUANTITY_DRIVERS,
  FOOTING_VALUE_DRIVER_LABELS,
  FOOTING_VALUE_DRIVERS,
} from "@/constants/footing-drivers";
import {
  defaultInputTargetForComponent,
  defaultLineTypeForComponent,
} from "@/lib/footing-drivers";
import {
  FOOTING_PRODUCT_CODES,
  FOOTING_STRUCTURE_TYPES,
  FOOTING_TYPES,
} from "@/constants/footing-price-fields";

/** Workbook Variables section — material only (labor and equipment have their own tabs). */
export const FOOTING_VARIABLE_COMPONENTS = [
  "ColumnHeight",
  "RebarCageHeight",
  "ConcreteVolume",
  "SpreadFootingDeepth",
  "Spread Footing",
] as const;

/** Workbook Quantity (in Number) section only — never in Variables or Equipment */
export const FOOTING_QUANTITY_COMPONENTS = [
  "AnchorBolts",
  "BasePlate",
  "RebarCage",
  "Concrete",
  "OneTimeDelivery",
  "ExtraCharge",
  "HelixPile",
  "Plate",
] as const;

const VARIABLE_COMPONENT_SET = new Set<string>(FOOTING_VARIABLE_COMPONENTS);
const QUANTITY_COMPONENT_SET = new Set<string>(FOOTING_QUANTITY_COMPONENTS);

export function isFootingVariableComponent(component: string) {
  const trimmed = component.trim();
  if ((FOOTING_EQUIPMENT_PRODUCTS as readonly string[]).includes(trimmed)) return false;
  return VARIABLE_COMPONENT_SET.has(trimmed);
}

export function isFootingQuantityComponent(component: string) {
  return QUANTITY_COMPONENT_SET.has(component.trim());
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

/** Quantity (in Number) — Component | Quantity | Driver */
export const footingBomFields: AdminField[] = [
  ...CONTEXT_FIELDS,
  {
    key: "component",
    label: "Component",
    type: "select",
    options: [...FOOTING_QUANTITY_COMPONENTS],
    includeRowOptions: false,
    excludeOptions: [...FOOTING_VARIABLE_COMPONENTS],
    allowAddNew: true,
  },
  {
    key: "quantityPerColumn",
    label: "Quantity",
    type: "number",
  },
  {
    key: "quantityDriver",
    label: "Driver",
    type: "select",
    options: [...FOOTING_QUANTITY_DRIVERS],
    optionLabels: { ...FOOTING_QUANTITY_DRIVER_LABELS },
  },
];

/** Variables — Component | Value | Driver */
export const footingLengthFields: AdminField[] = [
  ...CONTEXT_FIELDS,
  {
    key: "component",
    label: "Component",
    type: "select",
    options: [...FOOTING_VARIABLE_COMPONENTS],
    includeRowOptions: false,
    excludeOptions: [...FOOTING_QUANTITY_COMPONENTS, ...FOOTING_EQUIPMENT_PRODUCTS],
    allowAddNew: true,
  },
  {
    key: "lengthLf",
    label: "Value",
    type: "number",
  },
  {
    key: "valueDriver",
    label: "Driver",
    type: "select",
    options: [...FOOTING_VALUE_DRIVERS].filter((driver) => driver !== "hoursPerColumn"),
    optionLabels: { ...FOOTING_VALUE_DRIVER_LABELS },
  },
];

const MATERIAL_KEY_MAP: Record<string, string> = {
  AnchorBolts: "AnchorBolt",
  BasePlate: "FootingPlate",
  Plate: "FootingPlate",
  ColumnHeight: "Column",
  ColumnLength: "Column",
  RebarCage: "ReBarCage",
  RebarCageHeight: "ReBarCage",
  ReBarCage: "ReBarCage",
  ConcreteVolume: "Concrete",
  Concrete: "Concrete",
  HelixPile: "HelixPile",
  HelixColumns: "HelixPile",
  FootingPlate: "FootingPlate",
  "Spread Footing": "SpreadFooting",
  SpreadFootingDeepth: "SpreadFooting",
  OneTimeDelivery: "ConcreteDelivery",
  ConcreteDelivery: "ConcreteDelivery",
  ExtraCharge: "ConcreteService",
  ConcreteService: "ConcreteService",
};

/** Maps Quantity row label → Variables row label (workbook pairing) */
const QTY_TO_VARIABLE_COMPONENT: Record<string, string> = {
  RebarCage: "RebarCageHeight",
  ReBarCage: "RebarCageHeight",
  Concrete: "ConcreteVolume",
  "Spread Footing": "SpreadFootingDeepth",
};

export function resolveFootingMaterialKeyFromComponent(component: string) {
  return MATERIAL_KEY_MAP[component.trim()] ?? component.trim();
}

/** All material names that may appear in FootingPrice for a BOM row. */
export function footingPriceMaterialKeys(materialKey: string, component?: string) {
  const keys = new Set<string>();
  const add = (value: string) => {
    const trimmed = value.trim();
    if (trimmed) keys.add(trimmed);
  };

  add(materialKey);
  if (component) {
    add(component);
    add(resolveFootingMaterialKeyFromComponent(component));
  }

  const normalizedKey = materialKey.trim().toLowerCase();
  for (const [componentName, mappedKey] of Object.entries(MATERIAL_KEY_MAP)) {
    if (mappedKey.toLowerCase() === normalizedKey) {
      add(componentName);
      add(mappedKey);
    }
  }

  return [...keys];
}

export function resolveFootingLengthLineComponent(component: string) {
  const trimmed = component.trim();
  return QTY_TO_VARIABLE_COMPONENT[trimmed] ?? trimmed;
}

export function findFootingLengthLine(
  lengthLines: Array<{ component: string; lengthLf: number; materialKey: string; valueDriver?: string }>,
  component: string,
) {
  const resolved = resolveFootingLengthLineComponent(component);
  const direct = lengthLines.find((line) => line.component === resolved);
  if (direct) return direct;

  const fallback = lengthLines.find((line) => line.component === component.trim());
  if (fallback) return fallback;

  if (component.trim() === "ColumnLength") {
    return lengthLines.find((line) => line.component === "ColumnHeight");
  }

  return undefined;
}

export function prepareFootingBomDefaults(component: string) {
  const trimmed = component.trim();
  const lineType = defaultLineTypeForComponent(trimmed);
  return {
    lineType,
    materialKey: resolveFootingMaterialKeyFromComponent(trimmed),
    quantityDriver: lineType === "service" ? "perWorkingDay" : "perColumn",
  };
}

export function prepareFootingLengthDefaults(component: string) {
  const trimmed = component.trim();
  return {
    materialKey: resolveFootingMaterialKeyFromComponent(trimmed),
    inputTarget: defaultInputTargetForComponent(trimmed),
    valueDriver:
      trimmed === "ConcreteVolume" ? "sqftPerColumn" : "lfPerColumn",
  };
}

export function nextFootingSortOrder(rows: Array<{ sortOrder?: number | null }>) {
  if (rows.length === 0) return 0;
  return Math.max(...rows.map((row) => Number(row.sortOrder ?? 0))) + 1;
}

/** @deprecated Use isFootingQuantityComponent */
export const FOOTING_BOM_COMPONENTS = FOOTING_QUANTITY_COMPONENTS;

/** @deprecated Use isFootingVariableComponent */
export const FOOTING_LENGTH_COMPONENTS = FOOTING_VARIABLE_COMPONENTS;

/** @deprecated Use quantityDriver */
export const FOOTING_FLAT_BOM_COMPONENTS = ["OneTimeDelivery", "ExtraCharge"] as const;

/** @deprecated Use quantityDriver */
export const FOOTING_QTY_BOM_COMPONENTS = ["AnchorBolts", "BasePlate", "HelixPile", "Plate"] as const;

/** @deprecated Use quantityDriver */
export const FOOTING_HARDWARE_BOM_COMPONENTS = FOOTING_QTY_BOM_COMPONENTS;

/** @deprecated Use quantityDriver */
export function isFlatFootingBomComponent(component: string) {
  return (FOOTING_FLAT_BOM_COMPONENTS as readonly string[]).includes(component.trim());
}

/** @deprecated Use quantityDriver */
export function isQtyFootingBomComponent(component: string) {
  return (FOOTING_QTY_BOM_COMPONENTS as readonly string[]).includes(component.trim());
}
