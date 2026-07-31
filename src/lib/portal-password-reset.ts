import { createHash, randomBytes } from "crypto";
import { getAppBaseUrl } from "@/lib/portal-email-verification";

export const PASSWORD_RESET_TTL_MS = 1000 * 60 * 60; // 1 hour

export function createPasswordResetToken() {
  const token = randomBytes(32).toString("hex");
  const tokenHash = hashPasswordResetToken(token);
  const expiresAt = new Date(Date.now() + PASSWORD_RESET_TTL_MS);
  return { token, tokenHash, expiresAt };
}

export function hashPasswordResetToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function buildPasswordResetUrl(token: string, request?: Request) {
  return `${getAppBaseUrl(request)}/reset-password?token=${encodeURIComponent(token)}`;
}
