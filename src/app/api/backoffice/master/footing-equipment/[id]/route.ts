import {
  deleteFootingEquipmentLine,
  updateFootingEquipmentLine,
} from "@/server/admin/footing-equipment.repository";
import { footingEquipmentLineSchema } from "@/server/admin/schemas";
import { routeErrorResponse } from "@/server/http/route-error-response";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const parsed = footingEquipmentLineSchema
      .partial()
      .parse(await request.json());
    const row = await updateFootingEquipmentLine(id, parsed);
    return Response.json(row);
  } catch (error) {
    return routeErrorResponse(error, "Failed to update footing equipment line");
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  const { id } = await params;
  await deleteFootingEquipmentLine(id);
  return new Response(null, { status: 204 });
}
