import type { AdminField } from "@/domain/admin-field";
import {
  MATERIAL_PRODUCT_CODES,
  MATERIAL_STRUCTURE_TYPES,
} from "@/constants/material-price-fields";
import { LABOR_TIME_ITEM_KEYS } from "@/constants/labor-time-drivers";

export { LABOR_TIME_ITEM_KEYS } from "@/constants/labor-time-drivers";

export const laborTimeEstimateFields: AdminField[] = [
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
    type: "select",
    options: [...LABOR_TIME_ITEM_KEYS],
    allowAddNew: true,
  },
  {
    key: "hoursPerUnit",
    label: "Hours per unit",
    type: "number",
  },
  {
    key: "metric",
    label: "Metric",
    type: "text",
    required: false,
  },
];

export function nextLaborTimeEstimateSortOrder(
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
