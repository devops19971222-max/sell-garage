import { buildVerificationEmailContent, sendEmail } from "@/lib/email";
import {
  buildEmailVerificationUrl,
  createEmailVerificationToken,
} from "@/lib/portal-email-verification";
import { hashPassword } from "@/lib/portal-password";
import { createPortalUser, findUserByEmail } from "@/server/portal/auth.repository";
import { portalRegisterSchema } from "@/server/portal/schemas";

export async function POST(request: Request) {
  if (!process.env.PORTAL_SESSION_SECRET) {
    return Response.json({ error: "Portal auth is not configured" }, { status: 503 });
  }

  const body = await request.json().catch(() => null);
  const parsed = portalRegisterSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }

  const { name, email, password } = parsed.data;
  const normalizedEmail = email.toLowerCase();

  const existing = await findUserByEmail(normalizedEmail);
  if (existing) {
    return Response.json({ error: "An account with this email already exists" }, { status: 409 });
  }

  const passwordHash = await hashPassword(password);
  const { token, tokenHash, expiresAt } = createEmailVerificationToken();

  const user = await createPortalUser({
    name,
    email: normalizedEmail,
    passwordHash,
    emailVerificationTokenHash: tokenHash,
    emailVerificationExpiresAt: expiresAt,
  });

  const verifyUrl = buildEmailVerificationUrl(token, request);
  const emailContent = buildVerificationEmailContent({ name: user.name, verifyUrl });
  const emailResult = await sendEmail({
    to: user.email,
    subject: emailContent.subject,
    html: emailContent.html,
    text: emailContent.text,
  });

  if (!emailResult.ok) {
    // Keep the account so the user can still complete verification once email is configured.
    // Surface the link in server logs only during local development.
    if (process.env.NODE_ENV === "development") {
      console.info("[portal/register] Verification link (email not delivered):", verifyUrl);
    }
  }

  return Response.json({
    ok: true,
    requiresEmailVerification: true,
    user: { id: user.id, email: user.email, name: user.name, avatarUrl: null },
  });
}
