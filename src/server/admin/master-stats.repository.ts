import { db } from "@/lib/db";

export type MasterCatalogStats = {
  materialPriceCount: number;
  materialBomCount: number;
  materialRuleCount: number;
  laborRoleCount: number;
  laborTimeEstimateCount: number;
  footingPriceCount: number;
  footingBomCount: number;
  footingLengthCount: number;
  footingLaborCount: number;
  footingEquipmentCount: number;
  equipmentProductCount: number;
  equipmentTimingCount: number;
  equipmentFleetCount: number;
  quoteConfig: {
    currency: string;
    marginPercent: number;
  } | null;
};

export async function getMasterCatalogStats(): Promise<MasterCatalogStats> {
  const [
    materialPriceCount,
    materialBomCount,
    materialRuleCount,
    laborRoleCount,
    laborTimeEstimateCount,
    footingPriceCount,
    footingBomCount,
    footingLengthCount,
    footingLaborCount,
    footingEquipmentCount,
    equipmentProductCount,
    equipmentTimingCount,
    equipmentFleetCount,
    config,
  ] = await Promise.all([
    db.materialPrice.count(),
    db.materialBomLine.count(),
    db.materialQuantityRule.count(),
    db.laborRole.count(),
    db.laborTimeEstimate.count(),
    db.footingPrice.count(),
    db.footingBomLine.count(),
    db.footingLengthLine.count(),
    db.footingLaborLine.count(),
    db.footingEquipmentLine.count(),
    db.equipmentProduct.count(),
    db.equipmentTimingEstimate.count(),
    db.equipmentFleetSetting.count(),
    db.quoteConfig.findUnique({ where: { id: "default" } }),
  ]);

  return {
    materialPriceCount,
    materialBomCount,
    materialRuleCount,
    laborRoleCount,
    laborTimeEstimateCount,
    footingPriceCount,
    footingBomCount,
    footingLengthCount,
    footingLaborCount,
    footingEquipmentCount,
    equipmentProductCount,
    equipmentTimingCount,
    equipmentFleetCount,
    quoteConfig: config
      ? { currency: config.currency, marginPercent: config.marginPercent }
      : null,
  };
}
