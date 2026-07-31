import { db } from "@/lib/db";

export async function loadMaterialCalculatorData() {
  const [prices, bomLines, globalRules, materialConfig] = await Promise.all([
    db.materialPrice.findMany(),
    db.materialBomLine.findMany({ orderBy: { sortOrder: "asc" } }),
    db.materialQuantityRule.findMany({ orderBy: { sortOrder: "asc" } }),
    db.materialConfig.findUnique({ where: { id: "default" } }),
  ]);

  return {
    prices,
    bomLines,
    globalRules,
    fabricationChargePercent: materialConfig?.fabricationChargePercent ?? 0.3,
  };
}
