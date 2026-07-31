import { calculateMultiBuildingQuoteFromDb } from "@/server/quotes/quote-pricing.service";
import { createQuoteSchema } from "@/server/quotes/quote.schema";
import type { QuoteListScope } from "@/server/quotes/quote.repository";
import { createQuote, listQuotes } from "@/server/quotes/quote.repository";
import { ZodError } from "zod";

function parseQuoteScope(value: string | null): QuoteListScope {
  if (value === "internal" || value === "portal" || value === "all") {
    return value;
  }
  return "all";
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const scope = parseQuoteScope(searchParams.get("scope"));
    const quotes = await listQuotes({ scope });
    return Response.json(quotes);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to list quotes";
    return Response.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = createQuoteSchema.parse(await request.json());
    const calculation = await calculateMultiBuildingQuoteFromDb(body.buildings, {
      state: body.state,
    });
    const quote = await createQuote(body, calculation);
    return Response.json(quote, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) {
      return Response.json({ error: "Invalid quote input", details: error.flatten() }, { status: 400 });
    }

    const message = error instanceof Error ? error.message : "Failed to create quote";
    return Response.json({ error: message }, { status: 500 });
  }
}
