import {
  createMaterialBomLine,
  listMaterialBomLines,
} from "@/server/admin/material-bom.repository";
import { defaultQuantityDriverForComponent } from "@/lib/material-quantity-drivers";
import { materialBomLineSchema } from "@/server/admin/schemas";
import { resolveMaterialKeyFromComponent } from "@/constants/material-bom-fields";
import { routeErrorResponse } from "@/server/http/route-error-response";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rows = await listMaterialBomLines({
    productCode: searchParams.get("productCode") ?? undefined,
    structureType: searchParams.get("structureType") ?? undefined,
  });

  return Response.json(rows);
}

export async function POST(request: Request) {
  try {
    const raw = await request.json();
    const component = String(raw.component ?? "");
    const body = materialBomLineSchema.parse({
      ...raw,
      materialKey: raw.materialKey ?? resolveMaterialKeyFromComponent(component),
      quantityDriver:
        raw.quantityDriver ?? defaultQuantityDriverForComponent(component),
    });
    const row = await createMaterialBomLine(body);
    return Response.json(row, { status: 201 });
  } catch (error) {
    return routeErrorResponse(error, "Failed to create BOM line");
  }
}
