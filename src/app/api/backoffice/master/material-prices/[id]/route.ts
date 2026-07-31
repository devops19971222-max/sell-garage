import {
  deleteMaterialPrice,
  updateMaterialPrice,
} from "@/server/admin/material-price.repository";
import { materialPriceSchema } from "@/server/admin/material-price.schema";
import { routeErrorResponse } from "@/server/http/route-error-response";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const body = materialPriceSchema.partial().parse(await request.json());
    const row = await updateMaterialPrice(id, body);
    return Response.json(row);
  } catch (error) {
    return routeErrorResponse(error, "Failed to update material price");
  }
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  await deleteMaterialPrice(id);
  return Response.json({ ok: true });
}
