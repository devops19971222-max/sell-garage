import { getPortalUser } from "@/lib/portal-auth";
import {
  buildQuoteProposalResponse,
  quoteProposalErrorResponse,
} from "@/server/proposals/proposal-response";
import { getPortalQuote } from "@/server/portal/quotes";

export const maxDuration = 60;

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getPortalUser();
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const quote = await getPortalQuote(id, user);
    if (!quote) {
      return Response.json({ error: "Quote not found" }, { status: 404 });
    }

    const format = new URL(request.url).searchParams.get("format");
    if (format !== "pdf") {
      return Response.json({ error: "Only PDF proposals are available" }, { status: 403 });
    }

    return await buildQuoteProposalResponse(id, request);
  } catch (error) {
    return quoteProposalErrorResponse(error);
  }
}
