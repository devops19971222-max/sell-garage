import { db } from "@/lib/db";
import type { Prisma } from "@prisma/client";

export function listFootingPrices() {
  return db.footingPrice.findMany({
    orderBy: [
      { footingType: "asc" },
      { productCode: "asc" },
      { structureType: "asc" },
      { material: "asc" },
    ],
  });
}

export function createFootingPrice(data: Prisma.FootingPriceCreateInput) {
  return db.footingPrice.create({ data });
}

export function updateFootingPrice(
  id: string,
  data: Prisma.FootingPriceUpdateInput,
) {
  return db.footingPrice.update({ where: { id }, data });
}

export function deleteFootingPrice(id: string) {
  return db.footingPrice.delete({ where: { id } });
}
