import { getPortalUser } from "@/lib/portal-auth";
import { listChatThreadsForPortalUser } from "@/server/portal/inquiry-chat.repository";

export async function GET() {
  const user = await getPortalUser();
  if (!user) {
    return Response.json({ error: "Not signed in" }, { status: 401 });
  }

  const threads = await listChatThreadsForPortalUser(user);
  return Response.json({ threads });
}
