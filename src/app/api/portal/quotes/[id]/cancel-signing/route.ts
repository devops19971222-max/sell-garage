import { getPortalUser } from "@/lib/portal-auth";
import { recordUnexpectedError } from "@/server/errors/unexpected-error-events";
import {
  cancelUnsignedQuoteSigning,
  QuoteOrderError,
} from "@/server/signnow/order-quote";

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
    const result = await cancelUnsignedQuoteSigning(id, user);
    return Response.json({ ok: true, quote: result });
  } catch (error) {
    if (error instanceof QuoteOrderError) {
      return Response.json({ error: error.message }, { status: error.status });
    }

    const { id } = await context.params;
    await recordUnexpectedError({
      source: "cancel-signing",
      error,
      route: `/api/portal/quotes/${id}/cancel-signing`,
      userId: user.id,
    });
    const message =
      error instanceof Error ? error.message : "Failed to cancel signing session";
    return Response.json({ error: message }, { status: 500 });
  }
}
