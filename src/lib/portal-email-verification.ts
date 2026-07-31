import { createHash, randomBytes } from "crypto";

export const EMAIL_VERIFICATION_TTL_MS = 1000 * 60 * 60 * 24; // 24 hours

export function createEmailVerificationToken() {
  const token = randomBytes(32).toString("hex");
  const tokenHash = hashEmailVerificationToken(token);
  const expiresAt = new Date(Date.now() + EMAIL_VERIFICATION_TTL_MS);
  return { token, tokenHash, expiresAt };
}

export function hashEmailVerificationToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function getAppBaseUrl(request?: Request) {
  const configured = process.env.APP_BASE_URL?.replace(/\/$/, "");
  if (configured) return configured;

  if (request) {
    const origin = request.headers.get("origin");
    if (origin) return origin.replace(/\/$/, "");

    const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
    if (host) {
      const proto = request.headers.get("x-forwarded-proto") ?? "http";
      return `${proto}://${host}`.replace(/\/$/, "");
    }
  }

  return "http://localhost:3000";
}

export function buildEmailVerificationUrl(token: string, request?: Request) {
  return `${getAppBaseUrl(request)}/verify-email?token=${encodeURIComponent(token)}`;
}

/** True only when the user completed email verification (not a legacy backfill). */
export function isPortalUserEmailVerified(
  emailVerifiedAt: Date | string | null | undefined,
  createdAt: Date | string,
) {
  if (!emailVerifiedAt) return false;
  return new Date(emailVerifiedAt).getTime() !== new Date(createdAt).getTime();
}
