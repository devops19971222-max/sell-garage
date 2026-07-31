export const BACKOFFICE_THEME_STORAGE_KEY = "backoffice-theme";
export const BACKOFFICE_THEME_ATTRIBUTE = "data-backoffice-theme";

export type BackofficeTheme = "dark" | "light";

export function isBackofficeTheme(value: unknown): value is BackofficeTheme {
  return value === "dark" || value === "light";
}

export function getStoredBackofficeTheme(): BackofficeTheme {
  if (typeof window === "undefined") return "dark";

  try {
    const stored = window.localStorage.getItem(BACKOFFICE_THEME_STORAGE_KEY);
    if (isBackofficeTheme(stored)) return stored;
  } catch {
    // Ignore storage access errors (private mode, etc.).
  }

  return "dark";
}

export function applyBackofficeTheme(theme: BackofficeTheme) {
  if (typeof document === "undefined") return;

  document.documentElement.setAttribute(BACKOFFICE_THEME_ATTRIBUTE, theme);

  document.querySelectorAll<HTMLElement>(".backoffice-shell").forEach((element) => {
    element.setAttribute("data-theme", theme);
  });
}

export function clearBackofficeThemeAttribute() {
  if (typeof document === "undefined") return;

  document.documentElement.removeAttribute(BACKOFFICE_THEME_ATTRIBUTE);
  document.querySelectorAll<HTMLElement>(".backoffice-shell").forEach((element) => {
    element.removeAttribute("data-theme");
  });
}

export function persistBackofficeTheme(theme: BackofficeTheme) {
  applyBackofficeTheme(theme);

  try {
    window.localStorage.setItem(BACKOFFICE_THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage write errors.
  }
}
