import { db } from "@/lib/db";
import {
  cascadeEquipmentProductDelete,
  cascadeEquipmentProductRename,
} from "@/server/admin/equipment-product-rename";
import { syncEquipmentFleetSettings } from "@/server/admin/equipment-fleet-settings";
import type { Prisma } from "@prisma/client";

export function isValidEquipmentProductName(product: string) {
  return product.trim().length > 0;
}

export async function cleanupInvalidEquipmentProductRows() {
  const rows = await db.equipmentProduct.findMany({ select: { id: true, product: true } });
  const invalidIds = rows.filter((row) => !isValidEquipmentProductName(row.product)).map((row) => row.id);

  if (invalidIds.length === 0) {
    return 0;
  }

  await db.equipmentProduct.deleteMany({
    where: { id: { in: invalidIds } },
  });

  return invalidIds.length;
}

export async function listEquipmentProducts() {
  await cleanupInvalidEquipmentProductRows();
  return db.equipmentProduct.findMany({ orderBy: { product: "asc" } });
}

export async function createEquipmentProduct(
  data: Prisma.EquipmentProductCreateInput,
) {
  return db.$transaction(async (tx) => {
    const created = await tx.equipmentProduct.create({ data });
    await syncEquipmentFleetSettings(tx);
    return created;
  });
}

export async function updateEquipmentProduct(
  id: string,
  data: Prisma.EquipmentProductUpdateInput,
) {
  const existing = await db.equipmentProduct.findUnique({ where: { id } });
  if (!existing) {
    return null;
  }

  return db.$transaction(async (tx) => {
    if (
      typeof data.product === "string" &&
      data.product !== existing.product
    ) {
      await cascadeEquipmentProductRename(existing.product, data.product, tx);
    }

    const updated = await tx.equipmentProduct.update({ where: { id }, data });
    await syncEquipmentFleetSettings(tx);
    return updated;
  });
}

export async function deleteEquipmentProduct(id: string) {
  const existing = await db.equipmentProduct.findUnique({ where: { id } });
  if (!existing) {
    return null;
  }

  await db.$transaction(async (tx) => {
    await tx.equipmentProduct.delete({ where: { id } });
    await cascadeEquipmentProductDelete(existing.product, tx);
    await syncEquipmentFleetSettings(tx);
  });

  return { ok: true as const };
}
