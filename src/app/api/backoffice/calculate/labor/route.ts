import { bomQuantitiesToLaborInput } from "@/server/pricing/bom-quantities";
import { filterByProductStructure } from "@/server/pricing/category-scoped-estimates";
import { calculateLaborQuote } from "@/server/pricing/labor-calculator";
import { loadLaborCalculatorData } from "@/server/pricing/labor-calculator-data";
import { laborCalculatorInputSchema } from "@/server/pricing/labor-schemas";
import { resolveProjectBomQuantities } from "@/server/pricing/resolve-project-bom";
import { routeErrorResponse } from "@/server/http/route-error-response";

export async function POST(request: Request) {
  try {
    const body = laborCalculatorInputSchema.parse(await request.json());
    const derived = await resolveProjectBomQuantities(body);
    const { config, roles, allTimeEstimates } = await loadLaborCalculatorData();

    if (!config) {
      return Response.json({ error: "Labor configuration not found" }, { status: 500 });
    }

    const timeEstimates = filterByProductStructure(
      allTimeEstimates,
      body.productCode,
      body.structureType,
    );

    const quantityInput = bomQuantitiesToLaborInput(derived, {
      prevailingWage: body.prevailingWage,
      perDiem: body.perDiem,
    });

    const result = calculateLaborQuote(quantityInput, { config, roles, timeEstimates }, derived);
    return Response.json(result);
  } catch (error) {
    if (error instanceof Error && error.message === "Material configuration not found") {
      return Response.json({ error: error.message }, { status: 500 });
    }
    return routeErrorResponse(error, "Failed to calculate labor");
  }
}
