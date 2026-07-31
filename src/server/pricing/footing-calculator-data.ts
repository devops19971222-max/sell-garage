import { db } from "@/lib/db";
import { listEquipmentFleetSettings } from "@/server/admin/equipment-fleet-settings";
import { listEquipmentProducts } from "@/server/admin/equipment-products";

export async function loadFootingCalculatorData() {
  const [
    config,
    prices,
    bomLines,
    lengthLines,
    laborLines,
    equipmentLines,
    materialPrices,
    materialBomLines,
    equipmentConfig,
    equipmentProducts,
    equipmentFleetSettings,
    laborRoles,
  ] = await Promise.all([
    db.footingConfig.findUnique({ where: { id: "default" } }),
    db.footingPrice.findMany(),
    db.footingBomLine.findMany({ orderBy: { sortOrder: "asc" } }),
    db.footingLengthLine.findMany({ orderBy: { sortOrder: "asc" } }),
    db.footingLaborLine.findMany({ orderBy: { sortOrder: "asc" } }),
    db.footingEquipmentLine.findMany({ orderBy: { sortOrder: "asc" } }),
    db.materialPrice.findMany(),
    db.materialBomLine.findMany({ orderBy: { sortOrder: "asc" } }),
    db.equipmentConfig.findUnique({ where: { id: "default" } }),
    listEquipmentProducts(),
    listEquipmentFleetSettings(),
    db.laborRole.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  return {
    config,
    prices,
    bomLines,
    lengthLines,
    laborLines,
    equipmentLines,
    materialPrices,
    materialBomLines,
    equipmentConfig,
    equipmentProducts,
    equipmentFleetSettings,
    laborRoles,
  };
}
