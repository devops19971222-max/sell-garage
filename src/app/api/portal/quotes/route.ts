import { getPortalUser } from "@/lib/portal-auth";
import { createPortalQuote } from "@/server/portal/quotes";
import { createPortalQuoteSchema } from "@/server/quotes/quote.schema";
import { ZodError } from "zod";

export async function POST(request: Request) {
  const user = await getPortalUser();
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = createPortalQuoteSchema.parse(await request.json());
    const quote = await createPortalQuote(body, user);

    return Response.json(quote, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) {
      return Response.json(
        { error: "Invalid quote input", details: error.flatten() },
        { status: 400 },
      );
    }

    const message = error instanceof Error ? error.message : "Failed to create quote";
    return Response.json({ error: message }, { status: 500 });
  }
}
