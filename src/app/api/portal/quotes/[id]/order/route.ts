import { getPortalUser } from "@/lib/portal-auth";
import { recordUnexpectedError } from "@/server/errors/unexpected-error-events";
import {
  orderQuoteForSigning,
  QuoteOrderError,
} from "@/server/signnow/order-quote";

export const maxDuration = 60;

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getPortalUser();
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const result = await orderQuoteForSigning(id, user);

    return Response.json({
      ok: true,
      message: "Signing session ready",
      quote: result.quote,
      signerEmail: result.signerEmail,
      documentId: result.documentId,
      signingUrl: result.signingUrl,
    });
  } catch (error) {
    if (error instanceof QuoteOrderError) {
      return Response.json({ error: error.message }, { status: error.status });
    }

    const { id } = await context.params;
    await recordUnexpectedError({
      source: "order",
      error,
      route: `/api/portal/quotes/${id}/order`,
      userId: user.id,
    });
    const message =
      error instanceof Error ? error.message : "Failed to start order signing";
    return Response.json({ error: message }, { status: 500 });
  }
}
