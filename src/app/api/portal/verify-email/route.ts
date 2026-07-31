import { hashEmailVerificationToken, isPortalUserEmailVerified } from "@/lib/portal-email-verification";
import {
  clearEmailVerificationTokens,
  findUserByEmailVerificationTokenHash,
  markEmailVerified,
} from "@/server/portal/auth.repository";
import { portalVerifyEmailSchema } from "@/server/portal/schemas";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = portalVerifyEmailSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }

  const tokenHash = hashEmailVerificationToken(parsed.data.token);
  const user = await findUserByEmailVerificationTokenHash(tokenHash);

  if (!user) {
    return Response.json(
      { error: "This verification link is invalid or has already been used." },
      { status: 400 },
    );
  }

  if (isPortalUserEmailVerified(user.emailVerifiedAt, user.createdAt)) {
    await clearEmailVerificationTokens(user.id);
    return Response.json({ ok: true, alreadyVerified: true });
  }

  if (
    user.emailVerificationExpiresAt &&
    user.emailVerificationExpiresAt.getTime() < Date.now()
  ) {
    return Response.json(
      { error: "This verification link has expired. Please register again or contact support." },
      { status: 400 },
    );
  }

  await markEmailVerified(user.id);

  return Response.json({ ok: true, alreadyVerified: false });
}
