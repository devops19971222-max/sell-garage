import { ensureTimingEstimateSchema } from "@/server/admin/ensure-timing-estimate-schema";
import {
  deleteEquipmentTimingEstimate,
  updateEquipmentTimingEstimate,
} from "@/server/admin/equipment-timing-estimates.repository";
import { equipmentTimingEstimateSchema } from "@/server/admin/schemas";
import { routeErrorResponse } from "@/server/http/route-error-response";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const { id } = await context.params;
  try {
    await ensureTimingEstimateSchema();
    const body = equipmentTimingEstimateSchema.partial().parse(await request.json());
    const row = await updateEquipmentTimingEstimate(id, body);
    return Response.json(row);
  } catch (error) {
    return routeErrorResponse(error, "Failed to update equipment timing estimate");
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  await deleteEquipmentTimingEstimate(id);
  return Response.json({ ok: true });
}
