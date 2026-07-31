import { getPortalUser } from "@/lib/portal-auth";
import { getInquiryForPortalUser, linkInquiryUserIfMissing } from "@/server/portal/inquiry-chat.repository";
import { createInquiryChatSseStream } from "@/server/portal/inquiry-chat-sse";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const user = await getPortalUser();
  if (!user) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { id } = await context.params;
  const inquiry = await getInquiryForPortalUser(id, user);
  if (!inquiry) {
    return new Response("Not found", { status: 404 });
  }

  await linkInquiryUserIfMissing(id, user.id);
  return createInquiryChatSseStream(id, { trackAsPortalViewer: true });
}
