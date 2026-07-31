import {
  deleteFootingLaborLine,
  updateFootingLaborLine,
} from "@/server/admin/footing-labor.repository";
import { footingLaborLineSchema } from "@/server/admin/schemas";
import { routeErrorResponse } from "@/server/http/route-error-response";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const parsed = footingLaborLineSchema.partial().parse(await request.json());
    const row = await updateFootingLaborLine(id, parsed);
    return Response.json(row);
  } catch (error) {
    return routeErrorResponse(error, "Failed to update footing labor line");
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  const { id } = await params;
  await deleteFootingLaborLine(id);
  return new Response(null, { status: 204 });
}
