import {
  deleteMaterialBomLine,
  updateMaterialBomLine,
} from "@/server/admin/material-bom.repository";
import { materialBomLineSchema } from "@/server/admin/schemas";
import { routeErrorResponse } from "@/server/http/route-error-response";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const body = materialBomLineSchema.partial().parse(await request.json());
    const row = await updateMaterialBomLine(id, body);
    return Response.json(row);
  } catch (error) {
    return routeErrorResponse(error, "Failed to update BOM line");
  }
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  await deleteMaterialBomLine(id);
  return Response.json({ ok: true });
}
