import {
  createMaterialPrice,
  listMaterialPrices,
} from "@/server/admin/material-price.repository";
import { materialPriceSchema } from "@/server/admin/material-price.schema";
import { routeErrorResponse } from "@/server/http/route-error-response";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rows = await listMaterialPrices({
    productCode: searchParams.get("productCode") ?? undefined,
    type: searchParams.get("type") ?? undefined,
    material: searchParams.get("material") ?? undefined,
    structure: searchParams.get("structure") ?? undefined,
    measure: searchParams.get("measure") ?? undefined,
  });

  return Response.json(rows);
}

export async function POST(request: Request) {
  try {
    const body = materialPriceSchema.parse(await request.json());
    const row = await createMaterialPrice(body);
    return Response.json(row, { status: 201 });
  } catch (error) {
    return routeErrorResponse(error, "Failed to create material price");
  }
}
