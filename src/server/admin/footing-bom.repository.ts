import { db } from "@/lib/db";
import type { Prisma } from "@prisma/client";

export type FootingBomFilters = {
  footingType?: string;
  productCode?: string;
  structureType?: string;
};

export function listFootingBomLines(filters: FootingBomFilters) {
  return db.footingBomLine.findMany({
    where: {
      ...(filters.footingType ? { footingType: filters.footingType } : {}),
      ...(filters.productCode ? { productCode: filters.productCode } : {}),
      ...(filters.structureType ? { structureType: filters.structureType } : {}),
    },
    orderBy: [
      { footingType: "asc" },
      { productCode: "asc" },
      { sortOrder: "asc" },
    ],
  });
}

export function createFootingBomLine(data: Prisma.FootingBomLineCreateInput) {
  return db.footingBomLine.create({ data });
}

export function updateFootingBomLine(
  id: string,
  data: Prisma.FootingBomLineUpdateInput,
) {
  return db.footingBomLine.update({ where: { id }, data });
}

export function deleteFootingBomLine(id: string) {
  return db.footingBomLine.delete({ where: { id } });
}
