import { ADMIN_COOKIE, verifyAdminPassword } from "@/lib/admin-auth";
import { createAdminToken } from "@/lib/admin-token";

export async function POST(request: Request) {
  const body = (await request.json()) as { password?: string };
  const password = body.password ?? "";

  if (!process.env.ADMIN_PASSWORD) {
    return Response.json({ error: "ADMIN_PASSWORD is not configured" }, { status: 503 });
  }

  if (!verifyAdminPassword(password)) {
    return Response.json({ error: "Invalid password" }, { status: 401 });
  }

  const token = await createAdminToken(password);
  const response = Response.json({ ok: true });
  response.headers.append(
    "Set-Cookie",
    `${ADMIN_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800`,
  );
  return response;
}
