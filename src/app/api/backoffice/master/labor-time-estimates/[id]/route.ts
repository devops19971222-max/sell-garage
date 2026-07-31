import {
  deleteLaborTimeEstimate,
  updateLaborTimeEstimate,
} from "@/server/admin/labor.repository";
import { laborTimeEstimateSchema } from "@/server/admin/schemas";
import { routeErrorResponse } from "@/server/http/route-error-response";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const body = laborTimeEstimateSchema.partial().parse(await request.json());
    const row = await updateLaborTimeEstimate(id, body);
    return Response.json(row);
  } catch (error) {
    return routeErrorResponse(error, "Failed to update time estimate");
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    await deleteLaborTimeEstimate(id);
    return new Response(null, { status: 204 });
  } catch (error) {
    return routeErrorResponse(error, "Failed to delete time estimate");
  }
}
