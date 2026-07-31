import { db } from "@/lib/db";
import type { Prisma } from "@prisma/client";

export type MaterialBomFilters = {
  productCode?: string;
  structureType?: string;
};

export function listMaterialBomLines(filters: MaterialBomFilters = {}) {
  return db.materialBomLine.findMany({
    where: {
      ...(filters.productCode ? { productCode: filters.productCode } : {}),
      ...(filters.structureType ? { structureType: filters.structureType } : {}),
    },
    orderBy: [{ productCode: "asc" }, { structureType: "asc" }, { sortOrder: "asc" }],
  });
}

export function createMaterialBomLine(data: Prisma.MaterialBomLineCreateInput) {
  return db.materialBomLine.create({ data });
}

export function updateMaterialBomLine(
  id: string,
  data: Prisma.MaterialBomLineUpdateInput,
) {
  return db.materialBomLine.update({ where: { id }, data });
}

export function deleteMaterialBomLine(id: string) {
  return db.materialBomLine.delete({ where: { id } });
}
