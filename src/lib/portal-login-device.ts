export type PortalLoginDeviceKind = "desktop" | "mobile" | "tablet" | "unknown";

export function resolvePortalLoginDevice(userAgent: string | null | undefined): PortalLoginDeviceKind {
  if (!userAgent) return "unknown";

  const ua = userAgent.toLowerCase();
  if (/ipad|tablet|kindle|silk|playbook/.test(ua)) return "tablet";
  if (/mobi|iphone|ipod|android.*mobile|windows phone/.test(ua)) return "mobile";
  if (/mozilla|chrome|safari|firefox|edg|opera|windows|macintosh|linux/.test(ua)) {
    return "desktop";
  }
  return "unknown";
}

export function portalLoginDeviceLabel(kind: PortalLoginDeviceKind) {
  switch (kind) {
    case "desktop":
      return "Desktop";
    case "mobile":
      return "Mobile";
    case "tablet":
      return "Tablet";
    default:
      return "Unknown";
  }
}
