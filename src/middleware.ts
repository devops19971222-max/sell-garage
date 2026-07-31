import { ADMIN_COOKIE, verifyAdminToken } from "@/lib/admin-token";
import { LOGIC_TEST_PREFIX } from "@/lib/backoffice-sections";
import { isPortalPathname, sanitizePortalRedirectPath } from "@/lib/portal-paths";
import { PORTAL_COOKIE, getPortalSessionCookieOptions, verifyPortalToken } from "@/lib/portal-token";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const LEGACY_REDIRECTS: Record<string, string> = {
  "/admin": "/backoffice",
  "/admin/login": "/backoffice/login",
  "/admin/footing_labor": "/backoffice/master/footing-labor",
  "/configurator": `${LOGIC_TEST_PREFIX}/configurator`,
  "/material": `${LOGIC_TEST_PREFIX}/material`,
  "/labor": `${LOGIC_TEST_PREFIX}/labor`,
  "/footings": `${LOGIC_TEST_PREFIX}/footings`,
  "/equipment": `${LOGIC_TEST_PREFIX}/equipment`,
};

const BACKOFFICE_OPS_REDIRECTS: Record<string, string> = {
  "/backoffice/quotes": `${LOGIC_TEST_PREFIX}/quotes`,
  "/backoffice/material": `${LOGIC_TEST_PREFIX}/material`,
  "/backoffice/labor": `${LOGIC_TEST_PREFIX}/labor`,
  "/backoffice/footings": `${LOGIC_TEST_PREFIX}/footings`,
  "/backoffice/equipment": `${LOGIC_TEST_PREFIX}/equipment`,
  "/backoffice/configurator": `${LOGIC_TEST_PREFIX}/configurator`,
};

function legacyRedirect(pathname: string, request: NextRequest) {
  if (LEGACY_REDIRECTS[pathname]) {
    return NextResponse.redirect(new URL(LEGACY_REDIRECTS[pathname], request.url));
  }

  if (pathname.startsWith("/admin/")) {
    return NextResponse.redirect(
      new URL(`/backoffice/master${pathname.slice("/admin".length)}`, request.url),
    );
  }

  if (BACKOFFICE_OPS_REDIRECTS[pathname]) {
    return NextResponse.redirect(new URL(BACKOFFICE_OPS_REDIRECTS[pathname], request.url));
  }

  if (pathname.startsWith("/backoffice/quotes/")) {
    return NextResponse.redirect(
      new URL(`${LOGIC_TEST_PREFIX}${pathname.slice("/backoffice".length)}`, request.url),
    );
  }

  return null;
}

type PortalSessionStatus = "anonymous" | "authenticated" | "blocked" | "unverified";

function clearPortalSessionOnResponse(response: NextResponse) {
  response.cookies.set(PORTAL_COOKIE, "", {
    ...getPortalSessionCookieOptions(),
    maxAge: 0,
  });
  return response;
}

async function fetchPortalSessionStatus(request: NextRequest): Promise<PortalSessionStatus> {
  const checkUrl = new URL("/api/portal/session-check", request.url);

  try {
    const response = await fetch(checkUrl, {
      headers: { cookie: request.headers.get("cookie") ?? "" },
      cache: "no-store",
    });

    if (!response.ok) {
      return "anonymous";
    }

    const data = (await response.json()) as { status?: PortalSessionStatus };
    if (
      data.status === "authenticated" ||
      data.status === "blocked" ||
      data.status === "unverified" ||
      data.status === "anonymous"
    ) {
      return data.status;
    }

    return "anonymous";
  } catch {
    return "anonymous";
  }
}

function continuePortalRequest(request: NextRequest) {
  const requestHeaders = new Headers(request.headers);
  const { pathname } = request.nextUrl;

  if (isPortalPathname(pathname)) {
    requestHeaders.set("x-portal-route", "1");
  }

  if (pathname === "/backoffice" || pathname.startsWith("/backoffice/")) {
    requestHeaders.set("x-backoffice-route", "1");
  }

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const legacy = legacyRedirect(pathname, request);
  if (legacy) return legacy;

  const isBackofficeLogin = pathname === "/backoffice/login";
  const isBackofficeApiLogin = pathname === "/api/backoffice/login";
  const isBackofficeRoute =
    pathname.startsWith("/backoffice") || pathname.startsWith("/api/backoffice");

  if (isBackofficeRoute && !isBackofficeLogin && !isBackofficeApiLogin) {
    const token = request.cookies.get(ADMIN_COOKIE)?.value;
    const password = process.env.ADMIN_PASSWORD ?? "";
    const valid = await verifyAdminToken(token, password);

    if (!valid) {
      if (pathname.startsWith("/api/backoffice")) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      const loginUrl = new URL("/backoffice/login", request.url);
      loginUrl.searchParams.set("from", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  const isPortalPublicAuth =
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/verify-email" ||
    pathname === "/forgot-password" ||
    pathname === "/reset-password" ||
    pathname === "/api/portal/login" ||
    pathname === "/api/portal/register" ||
    pathname === "/api/portal/verify-email" ||
    pathname === "/api/portal/forgot-password" ||
    pathname === "/api/portal/reset-password" ||
    pathname === "/api/portal/logout" ||
    pathname === "/api/portal/session-check" ||
    pathname === "/api/portal/contact";

  const isPortalAuthPage =
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/verify-email" ||
    pathname === "/forgot-password" ||
    pathname === "/reset-password";

  const isSigningCompletePage = /^\/quotes\/[^/]+\/signing-complete\/?$/.test(pathname);

  const isPortalProtected =
    (pathname === "/quotes" ||
      pathname.startsWith("/quotes/") ||
      pathname === "/profile" ||
      (pathname.startsWith("/api/portal") && !isPortalPublicAuth)) &&
    !isSigningCompletePage;

  if (isPortalAuthPage) {
    const token = request.cookies.get(PORTAL_COOKIE)?.value;
    const userId = await verifyPortalToken(token);

    if (userId) {
      const status = await fetchPortalSessionStatus(request);

      if (status === "authenticated") {
        const destination = sanitizePortalRedirectPath(request.nextUrl.searchParams.get("from"));
        return NextResponse.redirect(new URL(destination, request.url));
      }

      if (status === "blocked") {
        return clearPortalSessionOnResponse(continuePortalRequest(request));
      }

      if (status === "unverified") {
        return clearPortalSessionOnResponse(continuePortalRequest(request));
      }
    }
  }

  if (isPortalProtected) {
    const token = request.cookies.get(PORTAL_COOKIE)?.value;
    const userId = await verifyPortalToken(token);

    if (!userId) {
      if (pathname.startsWith("/api/portal")) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("from", pathname);
      return NextResponse.redirect(loginUrl);
    }

    const status = await fetchPortalSessionStatus(request);

    if (status === "blocked") {
      if (pathname.startsWith("/api/portal")) {
        return clearPortalSessionOnResponse(
          NextResponse.json({ error: "Account blocked" }, { status: 403 }),
        );
      }

      return clearPortalSessionOnResponse(
        NextResponse.redirect(new URL("/login?blocked=1", request.url)),
      );
    }

    if (status === "unverified") {
      if (pathname.startsWith("/api/portal")) {
        return clearPortalSessionOnResponse(
          NextResponse.json({ error: "Email verification required" }, { status: 403 }),
        );
      }

      return clearPortalSessionOnResponse(
        NextResponse.redirect(new URL("/login?verify=1", request.url)),
      );
    }

    if (status !== "authenticated") {
      if (pathname.startsWith("/api/portal")) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("from", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  if (isPortalPathname(pathname) && !isPortalPublicAuth && !isPortalAuthPage && !isPortalProtected) {
    const token = request.cookies.get(PORTAL_COOKIE)?.value;
    const userId = await verifyPortalToken(token);

    if (userId) {
      const status = await fetchPortalSessionStatus(request);

      if (status === "blocked") {
        return clearPortalSessionOnResponse(
          NextResponse.redirect(new URL("/login?blocked=1", request.url)),
        );
      }

      if (status === "unverified") {
        return clearPortalSessionOnResponse(
          NextResponse.redirect(new URL("/login?verify=1", request.url)),
        );
      }
    }
  }

  return continuePortalRequest(request);
}

export const config = {
  matcher: [
    "/backoffice",
    "/backoffice/:path*",
    "/api/backoffice/:path*",
    "/admin/:path*",
    "/quotes/:path*",
    "/configurator",
    "/material",
    "/labor",
    "/footings",
    "/equipment",
    "/quotes",
    "/projects",
    "/login",
    "/register",
    "/verify-email",
    "/forgot-password",
    "/reset-password",
    "/api/portal/:path*",
    "/",
    "/carports",
    "/carports/:path*",
    "/about",
    "/contact",
    "/resources",
    "/profile",
    "/profile/:path*",
    "/offline",
  ],
};
