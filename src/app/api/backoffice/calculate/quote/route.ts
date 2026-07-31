import {
  calculateMultiBuildingQuoteFromDb,
  calculateQuoteFromDb,
} from "@/server/quotes/quote-pricing.service";
import { calculateQuoteSchema } from "@/server/quotes/quote.schema";
import { ZodError } from "zod";

export async function POST(request: Request) {
  try {
    const body = calculateQuoteSchema.parse(await request.json());

    if ("buildings" in body) {
      const result = await calculateMultiBuildingQuoteFromDb(body.buildings);
      return Response.json(result);
    }

    const result = await calculateQuoteFromDb(body);
    return Response.json(result);
  } catch (error) {
    if (error instanceof ZodError) {
      return Response.json({ error: "Invalid quote input", details: error.flatten() }, { status: 400 });
    }

    const message = error instanceof Error ? error.message : "Failed to calculate quote";
    return Response.json({ error: message }, { status: 500 });
  }
}
