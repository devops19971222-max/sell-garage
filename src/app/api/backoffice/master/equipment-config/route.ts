import {
  getEquipmentConfigWithFleet,
  updateEquipmentConfigWithFleet,
} from "@/server/admin/equipment-config.repository";
import { equipmentConstantsUpdateSchema } from "@/server/admin/schemas";
import { routeErrorResponse } from "@/server/http/route-error-response";

export async function GET() {
  const result = await getEquipmentConfigWithFleet();
  if (!result) {
    return Response.json({ error: "Equipment config not found" }, { status: 404 });
  }
  return Response.json(result);
}

export async function PATCH(request: Request) {
  try {
    const body = equipmentConstantsUpdateSchema.parse(await request.json());
    const result = await updateEquipmentConfigWithFleet(body);
    return Response.json(result);
  } catch (error) {
    return routeErrorResponse(error, "Failed to update equipment config");
  }
}
