import { db } from "@/lib/db";
import type { Prisma } from "@prisma/client";

export function listEquipmentTimingEstimates() {
  return db.equipmentTimingEstimate.findMany({
    orderBy: [{ productCode: "asc" }, { structureType: "asc" }, { sortOrder: "asc" }],
  });
}

export async function createEquipmentTimingEstimate(
  data: Prisma.EquipmentTimingEstimateCreateInput,
) {
  let sortOrder = data.sortOrder;
  if (sortOrder === undefined) {
    const last = await db.equipmentTimingEstimate.findFirst({
      where: {
        productCode: data.productCode,
        structureType: data.structureType,
      },
      orderBy: { sortOrder: "desc" },
      select: { sortOrder: true },
    });
    sortOrder = (last?.sortOrder ?? -1) + 1;
  }

  return db.equipmentTimingEstimate.create({ data: { ...data, sortOrder } });
}

export function updateEquipmentTimingEstimate(
  id: string,
  data: Prisma.EquipmentTimingEstimateUpdateInput,
) {
  return db.equipmentTimingEstimate.update({ where: { id }, data });
}

export function deleteEquipmentTimingEstimate(id: string) {
  return db.equipmentTimingEstimate.delete({ where: { id } });
}
