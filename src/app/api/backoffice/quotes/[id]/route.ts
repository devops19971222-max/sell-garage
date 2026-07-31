import { updateQuoteStatusSchema } from "@/server/quotes/quote.schema";
import { deleteQuote, getQuoteById, updateQuoteStatus } from "@/server/quotes/quote.repository";
import { ZodError } from "zod";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const quote = await getQuoteById(id);

    if (!quote) {
      return Response.json({ error: "Quote not found" }, { status: 404 });
    }

    return Response.json(quote);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch quote";
    return Response.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const body = updateQuoteStatusSchema.parse(await request.json());
    const quote = await updateQuoteStatus(id, body.status);
    return Response.json(quote);
  } catch (error) {
    if (error instanceof ZodError) {
      return Response.json({ error: "Invalid update payload", details: error.flatten() }, { status: 400 });
    }

    const message = error instanceof Error ? error.message : "Failed to update quote";
    return Response.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    await deleteQuote(id);
    return Response.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to delete quote";
    const status = message === "Quote not found" ? 404 : 500;
    return Response.json({ error: message }, { status });
  }
}
