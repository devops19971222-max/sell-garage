import {
  createFootingLaborLine,
  listFootingLaborLines,
} from "@/server/admin/footing-labor.repository";
import { footingLaborLineSchema } from "@/server/admin/schemas";
import { prepareFootingLaborDefaults } from "@/constants/footing-labor-fields";
import { routeErrorResponse } from "@/server/http/route-error-response";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rows = await listFootingLaborLines({
    footingType: searchParams.get("footingType") ?? undefined,
    productCode: searchParams.get("productCode") ?? undefined,
    structureType: searchParams.get("structureType") ?? undefined,
  });

  return Response.json(rows);
}

export async function POST(request: Request) {
  try {
    const raw = await request.json();
    const defaults = prepareFootingLaborDefaults();
    const body = footingLaborLineSchema.parse({
      ...raw,
      laborRole: String(raw.laborRole ?? defaults.laborRole).trim(),
      valueDriver: raw.valueDriver ?? defaults.valueDriver,
      sortOrder: raw.sortOrder ?? 0,
    });
    const row = await createFootingLaborLine(body);
    return Response.json(row, { status: 201 });
  } catch (error) {
    return routeErrorResponse(error, "Failed to create footing labor line");
  }
}
