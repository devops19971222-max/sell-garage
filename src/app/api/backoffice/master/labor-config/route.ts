import {
  getLaborConfig,
  upsertLaborConfig,
} from "@/server/admin/labor.repository";
import { laborConfigSchema } from "@/server/admin/schemas";
import { routeErrorResponse } from "@/server/http/route-error-response";

export async function GET() {
  const config = await getLaborConfig();
  if (!config) {
    return Response.json({ error: "Labor config not found" }, { status: 404 });
  }
  return Response.json(config);
}

export async function PATCH(request: Request) {
  try {
    const body = laborConfigSchema.parse(await request.json());
    const config = await upsertLaborConfig(body);
    return Response.json(config);
  } catch (error) {
    return routeErrorResponse(error, "Failed to update labor config");
  }
}
