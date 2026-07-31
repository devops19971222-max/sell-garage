import { db } from "@/lib/db";
import type { EquipmentProduct, EquipmentTimingEstimate } from "@prisma/client";

export function filterActiveEquipmentTimingEstimates(
  estimates: EquipmentTimingEstimate[],
  products: EquipmentProduct[],
): EquipmentTimingEstimate[] {
  const validProducts = new Set(
    products.map((row) => row.product.trim()).filter(Boolean),
  );

  return estimates.filter((estimate) => {
    const equipmentProduct = estimate.equipmentProduct.trim();
    return equipmentProduct.length > 0 && validProducts.has(equipmentProduct);
  });
}

export async function cleanupOrphanedEquipmentTimingEstimates() {
  const [rows, products] = await Promise.all([
    db.equipmentTimingEstimate.findMany({ select: { id: true, equipmentProduct: true } }),
    db.equipmentProduct.findMany({ select: { product: true } }),
  ]);

  const validProducts = new Set(
    products.map((row) => row.product.trim()).filter(Boolean),
  );

  const orphanIds = rows
    .filter((row) => {
      const equipmentProduct = row.equipmentProduct.trim();
      return !equipmentProduct || !validProducts.has(equipmentProduct);
    })
    .map((row) => row.id);

  if (orphanIds.length === 0) {
    return 0;
  }

  const result = await db.equipmentTimingEstimate.deleteMany({
    where: { id: { in: orphanIds } },
  });

  return result.count;
}
