import {
  createFootingLengthLine,
  listFootingLengthLines,
} from "@/server/admin/footing-length.repository";
import { footingLengthLineSchema } from "@/server/admin/schemas";
import {
  isFootingVariableComponent,
  prepareFootingLengthDefaults,
  resolveFootingMaterialKeyFromComponent,
} from "@/constants/footing-bom-fields";
import { routeErrorResponse } from "@/server/http/route-error-response";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rows = await listFootingLengthLines({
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
    if (!isFootingVariableComponent(component)) {
      return Response.json(
        { error: `${component} belongs in Labor, Equipment, or Quantity — not Variables` },
        { status: 400 },
      );
    }
    const defaults = prepareFootingLengthDefaults(component);
    const body = footingLengthLineSchema.parse({
      ...raw,
      valueDriver: raw.valueDriver ?? defaults.valueDriver,
      inputTarget: raw.inputTarget ?? defaults.inputTarget,
      materialKey:
        raw.materialKey ?? resolveFootingMaterialKeyFromComponent(component),
    });
    const row = await createFootingLengthLine(body);
    return Response.json(row, { status: 201 });
  } catch (error) {
    return routeErrorResponse(error, "Failed to create footing length line");
  }
}
