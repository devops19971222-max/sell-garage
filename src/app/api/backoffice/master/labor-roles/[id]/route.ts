import {
  deleteLaborRole,
  updateLaborRole,
} from "@/server/admin/labor.repository";
import { laborRoleSchema } from "@/server/admin/schemas";
import { routeErrorResponse } from "@/server/http/route-error-response";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const body = laborRoleSchema.partial().parse(await request.json());
    const row = await updateLaborRole(id, body);
    return Response.json(row);
  } catch (error) {
    return routeErrorResponse(error, "Failed to update labor role");
  }
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  await deleteLaborRole(id);
  return Response.json({ ok: true });
}
