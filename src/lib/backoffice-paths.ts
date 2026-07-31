export function sanitizeBackofficeRedirectPath(path: string | null | undefined) {
  if (!path || !path.startsWith("/backoffice") || path.startsWith("/backoffice/login")) {
    return "/backoffice";
  }
  return path;
}
