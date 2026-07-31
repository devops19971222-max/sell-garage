import { buildPasswordResetEmailContent, sendEmail } from "@/lib/email";
import {
  buildPasswordResetUrl,
  createPasswordResetToken,
} from "@/lib/portal-password-reset";
import { findUserByEmail, setPasswordResetToken } from "@/server/portal/auth.repository";
import { portalForgotPasswordSchema } from "@/server/portal/schemas";

const GENERIC_SUCCESS_MESSAGE =
  "If an account exists for that email, we sent password reset instructions.";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = portalForgotPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }

  const normalizedEmail = parsed.data.email.toLowerCase();
  const user = await findUserByEmail(normalizedEmail);

  if (user && !user.blocked) {
    const { token, tokenHash, expiresAt } = createPasswordResetToken();

    await setPasswordResetToken(user.id, {
      passwordResetTokenHash: tokenHash,
      passwordResetExpiresAt: expiresAt,
    });

    const resetUrl = buildPasswordResetUrl(token, request);
    const emailContent = buildPasswordResetEmailContent({ name: user.name, resetUrl });
    const emailResult = await sendEmail({
      to: user.email,
      subject: emailContent.subject,
      html: emailContent.html,
      text: emailContent.text,
    });

    if (!emailResult.ok && process.env.NODE_ENV === "development") {
      console.info("[portal/forgot-password] Reset link (email not delivered):", resetUrl);
    }
  }

  return Response.json({ ok: true, message: GENERIC_SUCCESS_MESSAGE });
}
