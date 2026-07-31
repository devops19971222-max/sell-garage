import { bomQuantitiesToEquipmentInput } from "@/server/pricing/bom-quantities";
import { filterByProductStructure } from "@/server/pricing/category-scoped-estimates";
import { filterActiveEquipmentTimingEstimates } from "@/server/pricing/equipment-timing-estimates";
import { calculateEquipmentQuote } from "@/server/pricing/equipment-calculator";
import { loadEquipmentCalculatorData } from "@/server/pricing/equipment-calculator-data";
import { equipmentCalculatorInputSchema } from "@/server/pricing/equipment-schemas";
import { resolveProjectBomQuantities } from "@/server/pricing/resolve-project-bom";
import { routeErrorResponse } from "@/server/http/route-error-response";

export async function POST(request: Request) {
  try {
    const body = equipmentCalculatorInputSchema.parse(await request.json());
    const derived = await resolveProjectBomQuantities(body);
    const {
      equipmentConfig,
      equipmentProducts,
      fleetSettings,
      allTimingEstimates,
    } = await loadEquipmentCalculatorData();

    if (!equipmentConfig) {
      return Response.json({ error: "Equipment configuration not found" }, { status: 500 });
    }

    const timingEstimates = filterActiveEquipmentTimingEstimates(
      filterByProductStructure(allTimingEstimates, body.productCode, body.structureType),
      equipmentProducts,
    );

    const quantityInput = bomQuantitiesToEquipmentInput(derived);

    const result = calculateEquipmentQuote(
      quantityInput,
      {
        config: equipmentConfig,
        products: equipmentProducts,
        fleetSettings,
        timingEstimates,
      },
      derived,
    );

    return Response.json(result);
  } catch (error) {
    if (error instanceof Error && error.message === "Material configuration not found") {
      return Response.json({ error: error.message }, { status: 500 });
    }
    return routeErrorResponse(error, "Failed to calculate equipment");
  }
}
