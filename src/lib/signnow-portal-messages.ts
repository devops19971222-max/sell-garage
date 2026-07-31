export const PORTAL_SIGNNOW_COMPLETE_MESSAGE = "portal-signnow-complete" as const;

export type PortalSignNowCompleteMessage = {
  type: typeof PORTAL_SIGNNOW_COMPLETE_MESSAGE;
  quoteId: string;
};

export function isPortalSignNowCompleteMessage(
  data: unknown,
): data is PortalSignNowCompleteMessage {
  if (!data || typeof data !== "object") return false;
  const record = data as Record<string, unknown>;
  return (
    record.type === PORTAL_SIGNNOW_COMPLETE_MESSAGE &&
    typeof record.quoteId === "string" &&
    record.quoteId.length > 0
  );
}
