import { db } from "@/lib/db";
import type { Prisma } from "@prisma/client";

export type FootingLengthFilters = {
  footingType?: string;
  productCode?: string;
  structureType?: string;
};

export function listFootingLengthLines(filters: FootingLengthFilters) {
  return db.footingLengthLine.findMany({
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

export function createFootingLengthLine(
  data: Prisma.FootingLengthLineCreateInput,
) {
  return db.footingLengthLine.create({ data });
}

export function updateFootingLengthLine(
  id: string,
  data: Prisma.FootingLengthLineUpdateInput,
) {
  return db.footingLengthLine.update({ where: { id }, data });
}

export function deleteFootingLengthLine(id: string) {
  return db.footingLengthLine.delete({ where: { id } });
}
