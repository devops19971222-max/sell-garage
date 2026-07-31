import {
  buildQuoteProposalResponse,
  quoteProposalErrorResponse,
} from "@/server/proposals/proposal-response";

export const maxDuration = 60;

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    return await buildQuoteProposalResponse(id, request);
  } catch (error) {
    return quoteProposalErrorResponse(error);
  }
}
