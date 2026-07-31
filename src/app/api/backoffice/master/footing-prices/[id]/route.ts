import {
  deleteFootingPrice,
  updateFootingPrice,
} from "@/server/admin/footing-prices.repository";
import { footingPriceSchema } from "@/server/admin/schemas";
import { routeErrorResponse } from "@/server/http/route-error-response";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const body = footingPriceSchema.partial().parse(await request.json());
    const row = await updateFootingPrice(id, body);
    return Response.json(row);
  } catch (error) {
    return routeErrorResponse(error, "Failed to update footing price");
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  const { id } = await params;
  await deleteFootingPrice(id);
  return new Response(null, { status: 204 });
}
