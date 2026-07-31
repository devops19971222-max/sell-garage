import {
  getMaterialConfig,
  updateMaterialConfig,
} from "@/server/admin/material-config.repository";
import { materialConfigSchema } from "@/server/admin/schemas";
import { routeErrorResponse } from "@/server/http/route-error-response";

export async function GET() {
  const config = await getMaterialConfig();
  if (!config) {
    return Response.json({ error: "Material config not found" }, { status: 404 });
  }
  return Response.json(config);
}

export async function PATCH(request: Request) {
  try {
    const body = materialConfigSchema.parse(await request.json());
    const config = await updateMaterialConfig(body);
    return Response.json(config);
  } catch (error) {
    return routeErrorResponse(error, "Failed to update material config");
  }
}
