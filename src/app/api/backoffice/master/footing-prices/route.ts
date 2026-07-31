import {
  createFootingPrice,
  listFootingPrices,
} from "@/server/admin/footing-prices.repository";
import { footingPriceSchema } from "@/server/admin/schemas";
import { routeErrorResponse } from "@/server/http/route-error-response";

export async function GET() {
  const rows = await listFootingPrices();
  return Response.json(rows);
}

export async function POST(request: Request) {
  try {
    const body = footingPriceSchema.parse(await request.json());
    const row = await createFootingPrice(body);
    return Response.json(row, { status: 201 });
  } catch (error) {
    return routeErrorResponse(error, "Failed to create footing price");
  }
}
