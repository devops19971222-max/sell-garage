import { ensureTimingEstimateSchema } from "@/server/admin/ensure-timing-estimate-schema";
import {
  createEquipmentTimingEstimate,
  listEquipmentTimingEstimates,
} from "@/server/admin/equipment-timing-estimates.repository";
import { equipmentTimingEstimateSchema } from "@/server/admin/schemas";
import { cleanupOrphanedEquipmentTimingEstimates } from "@/server/pricing/equipment-timing-estimates";
import { routeErrorResponse } from "@/server/http/route-error-response";
import { Prisma } from "@prisma/client";

export async function GET() {
  await ensureTimingEstimateSchema();
  await cleanupOrphanedEquipmentTimingEstimates();

  const rows = await listEquipmentTimingEstimates();
  return Response.json(rows);
}

export async function POST(request: Request) {
  try {
    await ensureTimingEstimateSchema();
    const body = equipmentTimingEstimateSchema.parse(await request.json());
    const row = await createEquipmentTimingEstimate(body);
    return Response.json(row, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return Response.json(
        { error: "An estimate with this product, type, and item key already exists." },
        { status: 409 },
      );
    }
    return routeErrorResponse(error, "Failed to create equipment timing estimate");
  }
}
