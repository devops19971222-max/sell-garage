import {
  createFootingEquipmentLine,
  listFootingEquipmentLines,
} from "@/server/admin/footing-equipment.repository";
import { footingEquipmentLineSchema } from "@/server/admin/schemas";
import { prepareFootingEquipmentDefaults } from "@/constants/footing-equipment-fields";
import { routeErrorResponse } from "@/server/http/route-error-response";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rows = await listFootingEquipmentLines({
    footingType: searchParams.get("footingType") ?? undefined,
    productCode: searchParams.get("productCode") ?? undefined,
    structureType: searchParams.get("structureType") ?? undefined,
  });

  return Response.json(rows);
}

export async function POST(request: Request) {
  try {
    const raw = await request.json();
    const defaults = prepareFootingEquipmentDefaults();
    const body = footingEquipmentLineSchema.parse({
      ...raw,
      equipmentProduct: String(raw.equipmentProduct ?? "").trim(),
      valueDriver: raw.valueDriver ?? defaults.valueDriver,
      sortOrder: raw.sortOrder ?? 0,
    });
    const row = await createFootingEquipmentLine(body);
    return Response.json(row, { status: 201 });
  } catch (error) {
    return routeErrorResponse(error, "Failed to create footing equipment line");
  }
}
