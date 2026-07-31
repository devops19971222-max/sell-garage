import { db } from "@/lib/db";
import { listEquipmentFleetSettings } from "@/server/admin/equipment-fleet-settings";
import { listEquipmentProducts } from "@/server/admin/equipment-products";

export async function loadEquipmentCalculatorData() {
  const [equipmentConfig, equipmentProducts, fleetSettings, allTimingEstimates] =
    await Promise.all([
      db.equipmentConfig.findUnique({ where: { id: "default" } }),
      listEquipmentProducts(),
      listEquipmentFleetSettings(),
      db.equipmentTimingEstimate.findMany({
        orderBy: [{ productCode: "asc" }, { structureType: "asc" }, { sortOrder: "asc" }],
      }),
    ]);

  return {
    equipmentConfig,
    equipmentProducts,
    fleetSettings,
    allTimingEstimates,
  };
}
