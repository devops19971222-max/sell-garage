import { PORTAL_COOKIE, getPortalSessionCookieOptions } from "@/lib/portal-token";
import { NextResponse } from "next/server";

export async function POST() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(PORTAL_COOKIE, "", {
    ...getPortalSessionCookieOptions(),
    maxAge: 0,
  });
  return response;
}
