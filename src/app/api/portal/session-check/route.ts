import { resolvePortalSession } from "@/lib/portal-auth";

export async function GET() {
  const session = await resolvePortalSession();
  return Response.json({ status: session.kind });
}
