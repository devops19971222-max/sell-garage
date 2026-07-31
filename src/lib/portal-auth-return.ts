const AUTH_RETURN_STORAGE_KEY = "carport-portal-auth-return";

export function isValidPortalAuthReturn(path: string | null | undefined): path is string {
  return Boolean(
    path &&
      path.startsWith("/") &&
      !path.startsWith("//") &&
      !path.startsWith("/login") &&
      !path.startsWith("/register") &&
      !path.startsWith("/verify-email") &&
      !path.startsWith("/forgot-password") &&
      !path.startsWith("/reset-password"),
  );
}

export function rememberPortalAuthReturn(path: string | null | undefined) {
  if (typeof window === "undefined" || !isValidPortalAuthReturn(path)) {
    return;
  }

  try {
    sessionStorage.setItem(AUTH_RETURN_STORAGE_KEY, path);
  } catch {
    // Ignore quota / private-mode failures.
  }
}

export function peekPortalAuthReturn(): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const stored = sessionStorage.getItem(AUTH_RETURN_STORAGE_KEY);
    return isValidPortalAuthReturn(stored) ? stored : null;
  } catch {
    return null;
  }
}

export function takePortalAuthReturn(): string | null {
  const stored = peekPortalAuthReturn();
  if (typeof window === "undefined") {
    return stored;
  }

  try {
    sessionStorage.removeItem(AUTH_RETURN_STORAGE_KEY);
  } catch {
    // Ignore storage failures.
  }

  return stored;
}

/** Prefer an explicit `from` query, otherwise the stashed quoting return path. */
export function resolvePortalPostAuthPath(fromQuery: string | null | undefined): string {
  if (isValidPortalAuthReturn(fromQuery)) {
    rememberPortalAuthReturn(fromQuery);
    return fromQuery;
  }

  return takePortalAuthReturn() ?? "/quotes";
}

export function portalLoginHref(fromPath?: string | null) {
  const path = isValidPortalAuthReturn(fromPath) ? fromPath : peekPortalAuthReturn();
  return path ? `/login?from=${encodeURIComponent(path)}` : "/login";
}

export function portalRegisterHref(fromPath?: string | null) {
  const path = isValidPortalAuthReturn(fromPath) ? fromPath : peekPortalAuthReturn();
  return path ? `/register?from=${encodeURIComponent(path)}` : "/register";
}
