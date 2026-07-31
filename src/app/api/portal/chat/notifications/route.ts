import { getPortalUser } from "@/lib/portal-auth";
import { listAdminChatMessagesForPortalUserSince } from "@/server/portal/inquiry-chat.repository";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const user = await getPortalUser();
  if (!user) {
    return Response.json({ error: "Not signed in" }, { status: 401 });
  }

  const sinceParam = new URL(request.url).searchParams.get("since");
  const sinceMs = sinceParam ? Date.parse(sinceParam) : Number.NaN;
  if (!Number.isFinite(sinceMs)) {
    return Response.json({ error: "Invalid since parameter" }, { status: 400 });
  }

  const messages = await listAdminChatMessagesForPortalUserSince(
    user,
    new Date(sinceMs),
  );
  return Response.json({ messages });
}
