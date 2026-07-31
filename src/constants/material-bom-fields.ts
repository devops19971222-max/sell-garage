import {
  MATERIAL_QUANTITY_DRIVERS,
  MATERIAL_QUANTITY_DRIVER_LABELS,
} from "@/constants/material-quantity-drivers";
import type { AdminField } from "@/domain/admin-field";
import {
  MATERIAL_PRODUCT_CODES,
  MATERIAL_STRUCTURE_TYPES,
} from "@/constants/material-price-fields";

export const MATERIAL_BOM_COMPONENTS = [
  "Column",
  "Beam",
  "Purlin",
  "Spurlin",
  "Plate",
  "PlateFastener",
  "PurlingFastener",
  "SpurlinFastener",
  "SupportTube",
  "ConnectionArm",
  "ConnectionFastener",
  "Arm",
  "Yolk",
  "MainColumn",
  "ArmFastener",
] as const;

const COMPONENT_TO_MATERIAL_KEY: Record<string, string> = {
  PurlingFastener: "PurlinFasteners",
  PlateFastener: "PlateFasteners",
  Plate: "Plates",
  Spurlin: "SPurlin",
  SpurlinFastener: "SpurlinFasteners",
};

export function resolveMaterialKeyFromComponent(component: string) {
  const trimmed = component.trim();
  return COMPONENT_TO_MATERIAL_KEY[trimmed] ?? trimmed;
}

export const materialBomFields: AdminField[] = [
  {
    key: "component",
    label: "Component",
    type: "select",
    options: [...MATERIAL_BOM_COMPONENTS],
    allowAddNew: true,
  },
  {
    key: "quantityDriver",
    label: "Qty driver",
    type: "select",
    options: [...MATERIAL_QUANTITY_DRIVERS],
    optionLabels: { ...MATERIAL_QUANTITY_DRIVER_LABELS },
  },
  {
    key: "quantityPerColumn",
    label: "Qty per unit",
    type: "number",
  },
  {
    key: "lengthLf",
    label: "Length (in LF)",
    type: "number",
  },
  {
    key: "notes",
    label: "Notes",
    type: "text",
    required: false,
  },
];

export const materialBomContextFields: AdminField[] = [
  {
    key: "productCode",
    label: "Product",
    type: "select",
    options: [...MATERIAL_PRODUCT_CODES],
    allowAddNew: true,
  },
  {
    key: "structureType",
    label: "Structure type",
    type: "select",
    options: [...MATERIAL_STRUCTURE_TYPES],
    allowAddNew: true,
  },
  ...materialBomFields,
];

export function nextBomSortOrder(rows: Array<{ sortOrder?: number | null }>) {
  if (rows.length === 0) return 0;
  const max = Math.max(...rows.map((row) => Number(row.sortOrder ?? 0)));
  return max + 1;
}
