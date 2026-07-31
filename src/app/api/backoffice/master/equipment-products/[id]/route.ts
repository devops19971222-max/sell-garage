import {
  deleteEquipmentProduct,
  updateEquipmentProduct,
} from "@/server/admin/equipment-products";
import { equipmentProductSchema } from "@/server/admin/schemas";
import { routeErrorResponse } from "@/server/http/route-error-response";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const body = equipmentProductSchema.partial().parse(await request.json());
    const row = await updateEquipmentProduct(id, body);
    if (!row) {
      return Response.json({ error: "Equipment product not found" }, { status: 404 });
    }
    return Response.json(row);
  } catch (error) {
    return routeErrorResponse(error, "Failed to update equipment product");
  }
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const result = await deleteEquipmentProduct(id);
    if (!result) {
      return Response.json({ error: "Equipment product not found" }, { status: 404 });
    }
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "Failed to delete equipment product" }, { status: 500 });
  }
}
