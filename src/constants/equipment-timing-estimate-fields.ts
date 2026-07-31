import type { AdminField } from "@/domain/admin-field";

import {

  EQUIPMENT_DRIVER_KEYS,

  EQUIPMENT_DRIVER_LABELS,

} from "@/constants/equipment-timing-drivers";

import {

  MATERIAL_PRODUCT_CODES,

  MATERIAL_STRUCTURE_TYPES,

} from "@/constants/material-price-fields";



export { EQUIPMENT_DRIVER_KEYS } from "@/constants/equipment-timing-drivers";



export const equipmentTimingEstimateFields: AdminField[] = [

  {

    key: "productCode",

    label: "Product code",

    type: "select",

    options: [...MATERIAL_PRODUCT_CODES],

    allowAddNew: true,

  },

  {

    key: "structureType",

    label: "Type",

    type: "select",

    options: [...MATERIAL_STRUCTURE_TYPES],

    allowAddNew: true,

  },

  {

    key: "itemKey",

    label: "Item key",

    type: "text",

  },

  {

    key: "inputField",

    label: "Input field",

    type: "select",

    options: [...EQUIPMENT_DRIVER_KEYS],

    optionLabels: EQUIPMENT_DRIVER_LABELS,

    allowAddNew: false,

  },

  {
    key: "equipmentProduct",
    label: "Equipment",
    type: "select",
    options: [],
    allowAddNew: false,
  },

  {
    key: "hoursPerUnit",
    label: "Hours per unit",
    type: "number",
  },
];

export function nextEquipmentTimingSortOrder(
  rows: Array<{ productCode?: string | null; structureType?: string | null; sortOrder?: number | null }>,
  productCode: string,
  structureType: string,
) {
  const scoped = rows.filter(
    (row) => row.productCode === productCode && row.structureType === structureType,
  );
  if (scoped.length === 0) return 0;
  return Math.max(...scoped.map((row) => Number(row.sortOrder ?? 0))) + 1;
}

