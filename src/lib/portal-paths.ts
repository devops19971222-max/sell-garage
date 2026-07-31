const PORTAL_PREFIXES = ["/carports", "/quotes"] as const;

const PORTAL_EXACT_PATHS = new Set([
  "/",
  "/login",
  "/register",
  "/verify-email",
  "/about",
  "/contact",
  "/resources",
  "/carports",
  "/quotes",
  "/projects",
  "/profile",
  "/offline",
]);

export function isPortalPathname(pathname: string) {
  if (PORTAL_EXACT_PATHS.has(pathname)) return true;
  return PORTAL_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export function sanitizePortalRedirectPath(path: string | null | undefined) {
  if (
    !path ||
    !path.startsWith("/") ||
    path.startsWith("//") ||
    path.startsWith("/login") ||
    path.startsWith("/register") ||
    path.startsWith("/verify-email") ||
    path.startsWith("/forgot-password") ||
    path.startsWith("/reset-password")
  ) {
    return "/quotes";
  }
  return path;
}

export const PORTAL_QUOTE_INTENT_PARAM = "quote";
export const PORTAL_QUOTE_INTENT_VALUE = "1";

export function buildPathWithQuoteIntent(pathname: string) {
  const params = new URLSearchParams();
  params.set(PORTAL_QUOTE_INTENT_PARAM, PORTAL_QUOTE_INTENT_VALUE);
  return `${pathname}?${params.toString()}`;
}

export function hasQuoteIntent(searchParams: Pick<URLSearchParams, "get">) {
  return searchParams.get(PORTAL_QUOTE_INTENT_PARAM) === PORTAL_QUOTE_INTENT_VALUE;
}
