import {
  deleteFootingLengthLine,
  updateFootingLengthLine,
} from "@/server/admin/footing-length.repository";
import { footingLengthLineSchema } from "@/server/admin/schemas";
import { routeErrorResponse } from "@/server/http/route-error-response";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const body = footingLengthLineSchema.partial().parse(await request.json());
    const row = await updateFootingLengthLine(id, body);
    return Response.json(row);
  } catch (error) {
    return routeErrorResponse(error, "Failed to update footing length line");
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  const { id } = await params;
  await deleteFootingLengthLine(id);
  return new Response(null, { status: 204 });
}
