import {
  createEquipmentProduct,
  listEquipmentProducts,
} from "@/server/admin/equipment-products";
import { equipmentProductSchema } from "@/server/admin/schemas";
import { routeErrorResponse } from "@/server/http/route-error-response";

export async function GET() {
  const rows = await listEquipmentProducts();
  return Response.json(rows);
}

export async function POST(request: Request) {
  try {
    const body = equipmentProductSchema.parse(await request.json());
    const row = await createEquipmentProduct(body);
    return Response.json(row, { status: 201 });
  } catch (error) {
    return routeErrorResponse(error, "Failed to create equipment product");
  }
}
