import { isPortalUserEmailVerified } from "@/lib/portal-email-verification";
import { verifyPassword } from "@/lib/portal-password";
import {
  PORTAL_COOKIE,
  createPortalToken,
  getPortalSessionCookieOptions,
} from "@/lib/portal-token";
import {
  findUserByEmail,
  updateUserLastLoginAt,
} from "@/server/portal/auth.repository";
import {
  getRequestClientMeta,
  recordPortalLoginEvent,
} from "@/server/portal/login-events";
import { portalLoginSchema } from "@/server/portal/schemas";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  if (!process.env.PORTAL_SESSION_SECRET) {
    return Response.json({ error: "Portal auth is not configured" }, { status: 503 });
  }

  const body = await request.json().catch(() => null);
  const parsed = portalLoginSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }

  const { email, password } = parsed.data;
  const normalizedEmail = email.toLowerCase();
  const clientMeta = getRequestClientMeta(request);
  const user = await findUserByEmail(normalizedEmail);

  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    await recordPortalLoginEvent({
      email: normalizedEmail,
      userId: user?.id ?? null,
      success: false,
      reason: "invalid_credentials",
      ...clientMeta,
    });
    return Response.json({ error: "Invalid email or password" }, { status: 401 });
  }

  if (user.blocked) {
    await recordPortalLoginEvent({
      email: normalizedEmail,
      userId: user.id,
      success: false,
      reason: "blocked",
      ...clientMeta,
    });
    return Response.json({ error: "This account has been blocked. Contact support." }, { status: 403 });
  }

  if (!isPortalUserEmailVerified(user.emailVerifiedAt, user.createdAt)) {
    await recordPortalLoginEvent({
      email: normalizedEmail,
      userId: user.id,
      success: false,
      reason: "unverified",
      ...clientMeta,
    });
    return Response.json(
      {
        error:
          "Please verify your email before signing in. Check your inbox for the verification link.",
      },
      { status: 403 },
    );
  }

  await updateUserLastLoginAt(user.id);

  await recordPortalLoginEvent({
    email: normalizedEmail,
    userId: user.id,
    success: true,
    ...clientMeta,
  });

  const token = await createPortalToken(user.id);
  if (!token) {
    return Response.json({ error: "Portal auth is not configured" }, { status: 503 });
  }

  const response = NextResponse.json({
    ok: true,
    user: { id: user.id, email: user.email, name: user.name, avatarUrl: user.avatarUrl },
  });
  response.cookies.set(PORTAL_COOKIE, token, getPortalSessionCookieOptions());
  return response;
}
