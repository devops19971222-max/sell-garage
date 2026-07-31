import { db } from "@/lib/db";

export type PortalLoginFailureReason = "invalid_credentials" | "blocked" | "unverified";

export type RecordPortalLoginEventInput = {
  email: string;
  userId?: string | null;
  success: boolean;
  reason?: PortalLoginFailureReason | null;
  ip?: string | null;
  userAgent?: string | null;
  createdAt?: Date;
};

export function getRequestClientMeta(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip =
    forwarded?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    null;
  const userAgent = request.headers.get("user-agent");
  return { ip, userAgent };
}

export async function recordPortalLoginEvent(input: RecordPortalLoginEventInput) {
  try {
    await db.portalLoginEvent.create({
      data: {
        email: input.email.toLowerCase(),
        userId: input.userId ?? null,
        success: input.success,
        reason: input.success ? null : (input.reason ?? null),
        ip: input.ip ?? null,
        userAgent: input.userAgent ?? null,
        ...(input.createdAt ? { createdAt: input.createdAt } : {}),
      },
    });
  } catch (error) {
    console.error("[portal-login-event] failed to record", error);
  }
}

/** Seed success rows from User.lastLoginAt when no event exists yet (pre-history logins). */
export async function backfillPortalLoginEventsFromLastLogin() {
  const users = await db.user.findMany({
    where: { lastLoginAt: { not: null } },
    select: {
      id: true,
      email: true,
      lastLoginAt: true,
    },
  });

  for (const user of users) {
    if (!user.lastLoginAt) continue;

    const existing = await db.portalLoginEvent.findFirst({
      where: { userId: user.id, success: true },
      select: { id: true },
    });
    if (existing) continue;

    await recordPortalLoginEvent({
      email: user.email,
      userId: user.id,
      success: true,
      createdAt: user.lastLoginAt,
    });
  }
}
