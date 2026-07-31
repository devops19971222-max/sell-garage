import { db } from "@/lib/db";
import type { Prisma } from "@prisma/client";

export type FootingLaborFilters = {
  footingType?: string;
  productCode?: string;
  structureType?: string;
};

export function listFootingLaborLines(filters: FootingLaborFilters) {
  return db.footingLaborLine.findMany({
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

export function createFootingLaborLine(
  data: Prisma.FootingLaborLineCreateInput,
) {
  return db.footingLaborLine.create({ data });
}

export function updateFootingLaborLine(
  id: string,
  data: Prisma.FootingLaborLineUpdateInput,
) {
  return db.footingLaborLine.update({ where: { id }, data });
}

export function deleteFootingLaborLine(id: string) {
  return db.footingLaborLine.delete({ where: { id } });
}
