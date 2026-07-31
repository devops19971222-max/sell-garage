import { getDbClient, type DbTransaction } from "@/lib/db";
import {
  deleteEquipmentFleetSettingIfOrphaned,
  renameEquipmentFleetSettingProduct,
} from "@/server/admin/equipment-fleet-settings";

export async function cascadeEquipmentProductRename(
  oldProduct: string,
  newProduct: string,
  tx?: DbTransaction,
) {
  const from = oldProduct.trim();
  const to = newProduct.trim();
  if (!from || !to || from === to) {
    return 0;
  }

  const result = await getDbClient(tx).equipmentTimingEstimate.updateMany({
    where: { equipmentProduct: from },
    data: { equipmentProduct: to },
  });

  await renameEquipmentFleetSettingProduct(from, to, tx);

  return result.count;
}

export async function cascadeEquipmentProductDelete(
  deletedProduct: string,
  tx?: DbTransaction,
) {
  const client = getDbClient(tx);
  const product = deletedProduct.trim();
  if (!product) {
    return 0;
  }

  const remainingRates = await client.equipmentProduct.count({
    where: { product },
  });
  if (remainingRates > 0) {
    return 0;
  }

  const result = await client.equipmentTimingEstimate.deleteMany({
    where: { equipmentProduct: product },
  });

  await deleteEquipmentFleetSettingIfOrphaned(product, tx);

  return result.count;
}
