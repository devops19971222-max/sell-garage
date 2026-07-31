export const PORTAL_THEME_STORAGE_KEY = "portal-theme";
export const PORTAL_THEME_ATTRIBUTE = "data-portal-theme";

export type PortalTheme = "dark" | "light";

export function isPortalTheme(value: unknown): value is PortalTheme {
  return value === "dark" || value === "light";
}

export function getStoredPortalTheme(): PortalTheme {
  if (typeof window === "undefined") return "light";

  try {
    const stored = window.localStorage.getItem(PORTAL_THEME_STORAGE_KEY);
    if (isPortalTheme(stored)) return stored;
  } catch {
    // Ignore storage access errors (private mode, etc.).
  }

  return "light";
}

export function applyPortalTheme(theme: PortalTheme) {
  if (typeof document === "undefined") return;

  // Theme lives only on <html> so React-owned nodes stay hydration-safe.
  document.documentElement.setAttribute(PORTAL_THEME_ATTRIBUTE, theme);
}

export function clearPortalThemeAttribute() {
  if (typeof document === "undefined") return;

  document.documentElement.removeAttribute(PORTAL_THEME_ATTRIBUTE);
}

export function persistPortalTheme(theme: PortalTheme) {
  applyPortalTheme(theme);

  try {
    window.localStorage.setItem(PORTAL_THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage write errors.
  }
}
