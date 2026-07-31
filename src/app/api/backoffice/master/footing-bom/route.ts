import {
  createFootingBomLine,
  listFootingBomLines,
} from "@/server/admin/footing-bom.repository";
import { footingBomLineSchema } from "@/server/admin/schemas";
import {
  isFootingQuantityComponent,
  prepareFootingBomDefaults,
  resolveFootingMaterialKeyFromComponent,
} from "@/constants/footing-bom-fields";
import { routeErrorResponse } from "@/server/http/route-error-response";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rows = await listFootingBomLines({
    footingType: searchParams.get("footingType") ?? undefined,
    productCode: searchParams.get("productCode") ?? undefined,
    structureType: searchParams.get("structureType") ?? undefined,
  });

  return Response.json(rows);
}

export async function POST(request: Request) {
  try {
    const raw = await request.json();
    const component = String(raw.component ?? "");
    if (!isFootingQuantityComponent(component)) {
      return Response.json(
        { error: `${component} does not belong in Quantity (in Number)` },
        { status: 400 },
      );
    }
    const defaults = prepareFootingBomDefaults(component);
    const body = footingBomLineSchema.parse({
      ...raw,
      lengthLf: raw.lengthLf ?? 1,
      quantityDriver: raw.quantityDriver ?? defaults.quantityDriver,
      materialKey:
        raw.materialKey ?? resolveFootingMaterialKeyFromComponent(component),
    });
    const row = await createFootingBomLine(body);
    return Response.json(row, { status: 201 });
  } catch (error) {
    return routeErrorResponse(error, "Failed to create footing BOM line");
  }
}
