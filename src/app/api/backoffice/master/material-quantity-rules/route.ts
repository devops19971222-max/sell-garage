import {
  listMaterialQuantityRules,
  replaceMaterialQuantityRules,
} from "@/server/admin/material-quantity-rules.repository";
import { materialQuantityRulesBulkSchema } from "@/server/admin/schemas";
import { routeErrorResponse } from "@/server/http/route-error-response";

export async function GET() {
  const rules = await listMaterialQuantityRules();
  return Response.json(rules);
}

export async function PUT(request: Request) {
  try {
    const { rules } = materialQuantityRulesBulkSchema.parse(await request.json());

    const components = rules.map((rule) => rule.component);
    if (new Set(components).size !== components.length) {
      return Response.json({ error: "Each component can only have one rule" }, { status: 400 });
    }

    const saved = await replaceMaterialQuantityRules(rules);
    return Response.json(saved);
  } catch (error) {
    return routeErrorResponse(error, "Failed to save quantity rules", {
      source: "material-quantity-rules",
      route: "/api/backoffice/master/material-quantity-rules",
    });
  }
}
