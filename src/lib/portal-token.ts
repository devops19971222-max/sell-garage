export const PORTAL_COOKIE = "portal_session";
const SESSION_MAX_AGE = 60 * 60 * 24 * 30;

export const PORTAL_SESSION_MAX_AGE = SESSION_MAX_AGE;

export function getPortalSessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    maxAge: SESSION_MAX_AGE,
    path: "/",
    secure: process.env.NODE_ENV === "production",
  };
}

function getSessionSecret() {
  return process.env.PORTAL_SESSION_SECRET ?? "";
}

async function hmacHex(payload: string, secret: string) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(payload));
  return Array.from(new Uint8Array(signature))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export async function createPortalToken(userId: string) {
  const secret = getSessionSecret();
  if (!secret) return null;
  const signature = await hmacHex(userId, secret);
  return `${userId}.${signature}`;
}

export async function verifyPortalToken(token: string | undefined) {
  const secret = getSessionSecret();
  if (!token || !secret) return null;

  const dot = token.lastIndexOf(".");
  if (dot <= 0) return null;

  const userId = token.slice(0, dot);
  const signature = token.slice(dot + 1);
  const expected = await hmacHex(userId, secret);
  if (signature !== expected) return null;

  return userId;
}

export function portalSessionCookie(token: string) {
  return `${PORTAL_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_MAX_AGE}`;
}

export function clearPortalSessionCookie() {
  return `${PORTAL_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}
