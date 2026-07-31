import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { sanitizeBackofficeRedirectPath } from "@/lib/backoffice-paths";
import { ADMIN_COOKIE, createAdminToken, verifyAdminToken } from "@/lib/admin-token";

export { ADMIN_COOKIE };

function getAdminPassword() {
  return process.env.ADMIN_PASSWORD ?? "";
}

export { createAdminToken };

export async function verifyAdminSessionToken(token: string | undefined) {
  return verifyAdminToken(token, getAdminPassword());
}

export function verifyAdminPassword(password: string) {
  const expected = getAdminPassword();
  return Boolean(expected) && password === expected;
}

export async function isAdminAuthenticated() {
  const cookieStore = await cookies();
  return verifyAdminSessionToken(cookieStore.get(ADMIN_COOKIE)?.value);
}

export async function requireBackofficeAuth(callbackPath?: string) {
  const authed = await isAdminAuthenticated();
  if (authed) return;

  const nextPath = sanitizeBackofficeRedirectPath(callbackPath);
  redirect(`/backoffice/login?from=${encodeURIComponent(nextPath)}`);
}
