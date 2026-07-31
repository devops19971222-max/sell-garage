import { db } from "@/lib/db";

import {
  deriveBomQuantitiesFromParkingSpaces,
  type BomDerivedQuantities,
  type DeriveBomQuantitiesInput,
} from "./bom-quantities";

export async function resolveProjectBomQuantities(
  input: Omit<DeriveBomQuantitiesInput, "bomLines" | "cantileverPurlinsPerBeam" | "tSpanPurlinsPerBeam" | "globalRules">,
): Promise<BomDerivedQuantities> {
  const [bomLines, config, globalRules] = await Promise.all([
    db.materialBomLine.findMany({
      orderBy: { sortOrder: "asc" },
    }),
    db.materialConfig.findUnique({ where: { id: "default" } }),
    db.materialQuantityRule.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  return deriveBomQuantitiesFromParkingSpaces({
    ...input,
    bomLines,
    cantileverPurlinsPerBeam: config?.cantileverPurlinsPerBeam,
    tSpanPurlinsPerBeam: config?.tSpanPurlinsPerBeam,
    globalRules,
  });
}
