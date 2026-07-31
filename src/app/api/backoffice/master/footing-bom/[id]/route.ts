import {
  deleteFootingBomLine,
  updateFootingBomLine,
} from "@/server/admin/footing-bom.repository";
import { footingBomLineSchema } from "@/server/admin/schemas";
import { routeErrorResponse } from "@/server/http/route-error-response";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const parsed = footingBomLineSchema.partial().parse(await request.json());
    const row = await updateFootingBomLine(id, parsed);
    return Response.json(row);
  } catch (error) {
    return routeErrorResponse(error, "Failed to update footing BOM line");
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  const { id } = await params;
  await deleteFootingBomLine(id);
  return new Response(null, { status: 204 });
}
