export const ADMIN_COOKIE = "admin_session";
const PAYLOAD = "nextspan-admin";

async function hmacHex(secret: string) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(PAYLOAD));
  return Array.from(new Uint8Array(signature))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export async function createAdminToken(password: string) {
  return hmacHex(password);
}

export async function verifyAdminToken(token: string | undefined, password: string) {
  if (!token || !password) return false;
  const expected = await createAdminToken(password);
  return token === expected;
}
