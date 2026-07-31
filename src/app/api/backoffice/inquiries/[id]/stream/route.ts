import { getInquiryById } from "@/server/portal/inquiry-chat.repository";
import { createInquiryChatSseStream } from "@/server/portal/inquiry-chat-sse";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const inquiry = await getInquiryById(id);
  if (!inquiry) {
    return new Response("Not found", { status: 404 });
  }

  return createInquiryChatSseStream(id);
}
