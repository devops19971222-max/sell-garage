import { db } from "@/lib/db";
import type { Prisma } from "@prisma/client";

export type MaterialPriceFilters = {
  productCode?: string;
  type?: string;
  material?: string;
  structure?: string;
  measure?: string;
};

export function listMaterialPrices(filters: MaterialPriceFilters) {
  return db.materialPrice.findMany({
    where: {
      ...(filters.productCode ? { productCode: filters.productCode } : {}),
      ...(filters.type ? { type: filters.type } : {}),
      ...(filters.material ? { material: filters.material } : {}),
      ...(filters.structure ? { structure: filters.structure } : {}),
      ...(filters.measure ? { measure: filters.measure } : {}),
    },
    orderBy: [
      { productCode: "asc" },
      { type: "asc" },
      { material: "asc" },
    ],
  });
}

export function createMaterialPrice(data: Prisma.MaterialPriceCreateInput) {
  return db.materialPrice.create({ data });
}

export function updateMaterialPrice(
  id: string,
  data: Prisma.MaterialPriceUpdateInput,
) {
  return db.materialPrice.update({ where: { id }, data });
}

export function deleteMaterialPrice(id: string) {
  return db.materialPrice.delete({ where: { id } });
}
