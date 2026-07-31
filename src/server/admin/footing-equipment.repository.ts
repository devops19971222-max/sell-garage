import { db } from "@/lib/db";
import type { Prisma } from "@prisma/client";

export type FootingEquipmentFilters = {
  footingType?: string;
  productCode?: string;
  structureType?: string;
};

export function listFootingEquipmentLines(filters: FootingEquipmentFilters) {
  return db.footingEquipmentLine.findMany({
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

export function createFootingEquipmentLine(
  data: Prisma.FootingEquipmentLineCreateInput,
) {
  return db.footingEquipmentLine.create({ data });
}

export function updateFootingEquipmentLine(
  id: string,
  data: Prisma.FootingEquipmentLineUpdateInput,
) {
  return db.footingEquipmentLine.update({ where: { id }, data });
}

export function deleteFootingEquipmentLine(id: string) {
  return db.footingEquipmentLine.delete({ where: { id } });
}
