import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { startOfToday } from "@/lib/dashboard-series";
import { isPortalUserEmailVerified } from "@/lib/portal-email-verification";
import { sanitizePortalRedirectPath } from "@/lib/portal-paths";
import {
  PORTAL_COOKIE,
  createPortalToken,
  getPortalSessionCookieOptions,
  verifyPortalToken,
} from "@/lib/portal-token";
import {
  findPortalSessionUser,
  updateUserLastLoginAt,
} from "@/server/portal/auth.repository";
import { recordPortalLoginEvent } from "@/server/portal/login-events";

export { PORTAL_COOKIE, createPortalToken };

export type PortalUser = {
  id: string;
  email: string;
  name: string;
  avatarUrl: string | null;
};

export type PortalSessionState =
  | { kind: "anonymous" }
  | { kind: "authenticated"; user: PortalUser }
  | { kind: "blocked" }
  | { kind: "unverified" };

export async function clearPortalSession() {
  const cookieStore = await cookies();
  cookieStore.set(PORTAL_COOKIE, "", {
    ...getPortalSessionCookieOptions(),
    maxAge: 0,
  });
}

export async function getPortalSessionUserId() {
  const cookieStore = await cookies();
  return verifyPortalToken(cookieStore.get(PORTAL_COOKIE)?.value);
}

async function touchPortalLoginActivity(
  userId: string,
  email: string,
  lastLoginAt: Date | null,
) {
  const todayStart = startOfToday();
  if (lastLoginAt != null && lastLoginAt >= todayStart) return;

  try {
    await updateUserLastLoginAt(userId);
    await recordPortalLoginEvent({
      email,
      userId,
      success: true,
    });
  } catch {
    // Auth must not fail if activity write fails.
  }
}

export async function resolvePortalSession(): Promise<PortalSessionState> {
  const userId = await getPortalSessionUserId();
  if (!userId) return { kind: "anonymous" };

  const user = await findPortalSessionUser(userId);

  if (!user) {
    return { kind: "anonymous" };
  }

  if (user.blocked) {
    return { kind: "blocked" };
  }

  if (!isPortalUserEmailVerified(user.emailVerifiedAt, user.createdAt)) {
    return { kind: "unverified" };
  }

  // First portal activity of the US business day counts toward "Today login".
  await touchPortalLoginActivity(user.id, user.email, user.lastLoginAt);

  return {
    kind: "authenticated",
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      avatarUrl: user.avatarUrl,
    },
  };
}

export async function getPortalUser(): Promise<PortalUser | null> {
  const session = await resolvePortalSession();
  return session.kind === "authenticated" ? session.user : null;
}

export async function requirePortalAuth(callbackPath?: string) {
  const session = await resolvePortalSession();
  if (session.kind === "authenticated") return session.user;

  if (session.kind === "blocked") {
    redirect("/login?blocked=1");
  }

  if (session.kind === "unverified") {
    redirect("/login?verify=1");
  }

  const nextPath = sanitizePortalRedirectPath(callbackPath);
  redirect(`/login?from=${encodeURIComponent(nextPath)}`);
}
