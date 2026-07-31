import {
  getQuoteConfig,
  upsertQuoteConfig,
} from "@/server/admin/settings.repository";
import { quoteConfigSchema } from "@/server/admin/schemas";
import { routeErrorResponse } from "@/server/http/route-error-response";

export async function GET() {
  const config = await getQuoteConfig();
  return Response.json(config);
}

export async function PATCH(request: Request) {
  try {
    const body = quoteConfigSchema.parse(await request.json());
    const config = await upsertQuoteConfig(body);
    return Response.json(config);
  } catch (error) {
    return routeErrorResponse(error, "Failed to update settings");
  }
}
