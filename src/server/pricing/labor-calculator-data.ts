import { db } from "@/lib/db";

export async function loadLaborCalculatorData() {
  const [config, roles, allTimeEstimates] = await Promise.all([
    db.laborConfig.findUnique({ where: { id: "default" } }),
    db.laborRole.findMany({ orderBy: { sortOrder: "asc" } }),
    db.laborTimeEstimate.findMany({
      orderBy: [{ productCode: "asc" }, { structureType: "asc" }, { sortOrder: "asc" }],
    }),
  ]);

  return { config, roles, allTimeEstimates };
}
