import { hashPasswordResetToken } from "@/lib/portal-password-reset";
import { hashPassword } from "@/lib/portal-password";
import {
  findUserByPasswordResetTokenHash,
  resetUserPassword,
} from "@/server/portal/auth.repository";
import { portalResetPasswordSchema } from "@/server/portal/schemas";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = portalResetPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }

  const tokenHash = hashPasswordResetToken(parsed.data.token);
  const user = await findUserByPasswordResetTokenHash(tokenHash);

  if (!user) {
    return Response.json(
      { error: "This password reset link is invalid or has already been used." },
      { status: 400 },
    );
  }

  if (user.passwordResetExpiresAt && user.passwordResetExpiresAt.getTime() < Date.now()) {
    return Response.json(
      { error: "This password reset link has expired. Please request a new one." },
      { status: 400 },
    );
  }

  const passwordHash = await hashPassword(parsed.data.password);

  await resetUserPassword(user.id, passwordHash);

  return Response.json({ ok: true });
}
