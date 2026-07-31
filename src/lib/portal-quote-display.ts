import type { PortalDepositState } from "@/lib/portal-deposit-state";

export const PORTAL_QUOTE_STATUS_LABELS: Record<string, string> = {
  DRAFT: "Proposal",
  // Legacy status — treated the same as DRAFT in the product UI.
  SENT: "Proposal",
  SIGNED: "Signed",
  ACCEPTED: "Accepted",
  REJECTED: "Declined",
};

export function portalQuoteStatusLabel(
  status: string,
  depositState: PortalDepositState = "none",
) {
  // Processing is payment-driven while the quote stays SIGNED.
  if (status === "SIGNED" && depositState === "checking") {
    return "Processing";
  }
  return PORTAL_QUOTE_STATUS_LABELS[status] ?? status;
}

export function portalQuoteStatusClass(
  status: string,
  depositState: PortalDepositState = "none",
) {
  if (status === "SIGNED" && depositState === "checking") {
    return "portal-status-badge is-accent";
  }

  switch (status) {
    case "SIGNED":
      return "portal-status-badge is-accent";
    case "ACCEPTED":
      return "portal-status-badge is-success";
    case "REJECTED":
      return "portal-status-badge is-muted";
    default:
      return "portal-status-badge is-accent";
  }
}

export function formatPortalQuoteDate(value: Date | string) {
  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
