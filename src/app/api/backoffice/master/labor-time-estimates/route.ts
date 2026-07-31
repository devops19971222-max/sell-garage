import { ensureTimingEstimateSchema } from "@/server/admin/ensure-timing-estimate-schema";
import {
  createLaborTimeEstimate,
  listLaborTimeEstimates,
} from "@/server/admin/labor.repository";
import { laborTimeEstimateSchema } from "@/server/admin/schemas";
import { routeErrorResponse } from "@/server/http/route-error-response";

export async function GET() {
  await ensureTimingEstimateSchema();
  const rows = await listLaborTimeEstimates();
  return Response.json(rows);
}

export async function POST(request: Request) {
  try {
    await ensureTimingEstimateSchema();
    const body = laborTimeEstimateSchema.parse(await request.json());
    const row = await createLaborTimeEstimate(body);
    return Response.json(row, { status: 201 });
  } catch (error) {
    return routeErrorResponse(error, "Failed to create time estimate");
  }
}
