import { bomQuantitiesToMaterialInput } from "@/server/pricing/bom-quantities";
import { calculateFootingQuote } from "@/server/pricing/footing-calculator";
import { loadFootingCalculatorData } from "@/server/pricing/footing-calculator-data";
import { footingCalculatorInputSchema } from "@/server/pricing/footing-schemas";
import { resolveProjectBomQuantities } from "@/server/pricing/resolve-project-bom";
import { routeErrorResponse } from "@/server/http/route-error-response";

export async function POST(request: Request) {
  try {
    const body = footingCalculatorInputSchema.parse(await request.json());
    const derived = await resolveProjectBomQuantities(body);
    const data = await loadFootingCalculatorData();

    if (!data.config) {
      return Response.json({ error: "Footing configuration not found" }, { status: 500 });
    }

    if (!data.equipmentConfig) {
      return Response.json({ error: "Equipment configuration not found" }, { status: 500 });
    }

    const result = calculateFootingQuote(
      body,
      derived,
      {
        config: data.config,
        prices: data.prices,
        bomLines: data.bomLines,
        lengthLines: data.lengthLines,
        laborLines: data.laborLines,
        equipmentLines: data.equipmentLines,
        materialPrices: data.materialPrices,
        materialBomLines: data.materialBomLines,
        defaultWorkingDays: data.equipmentConfig.maxDaysPerJob,
        equipmentConfig: data.equipmentConfig,
        equipmentProducts: data.equipmentProducts,
        equipmentFleetSettings: data.equipmentFleetSettings,
        laborRoles: data.laborRoles,
      },
    );

    return Response.json({
      ...result,
      materialInput: bomQuantitiesToMaterialInput(derived),
    });
  } catch (error) {
    return routeErrorResponse(error, "Failed to calculate footings");
  }
}
