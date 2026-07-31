import { bomQuantitiesToMaterialInput } from "@/server/pricing/bom-quantities";
import { calculateMaterialQuote } from "@/server/pricing/material-calculator";
import { loadMaterialCalculatorData } from "@/server/pricing/material-calculator-data";
import { materialCalculatorInputSchema } from "@/server/pricing/material-schemas";
import { resolveProjectBomQuantities } from "@/server/pricing/resolve-project-bom";
import { routeErrorResponse } from "@/server/http/route-error-response";

export async function POST(request: Request) {
  try {
    const body = materialCalculatorInputSchema.parse(await request.json());
    const derived = await resolveProjectBomQuantities(body);
    const catalog = await loadMaterialCalculatorData();

    const input = {
      ...bomQuantitiesToMaterialInput(derived),
      parkingSpaces: derived.parkingSpaces,
    };

    const result = calculateMaterialQuote(input, catalog, derived);
    return Response.json(result);
  } catch (error) {
    if (error instanceof Error && error.message === "Material configuration not found") {
      return Response.json({ error: error.message }, { status: 500 });
    }
    return routeErrorResponse(error, "Failed to calculate material");
  }
}
