export const QUOTE_STATUSES = ["DRAFT", "SENT", "SIGNED", "ACCEPTED", "REJECTED"] as const;

export type QuoteStatus = (typeof QUOTE_STATUSES)[number];

/** Open quotes not yet ordered (SENT is legacy, treated as proposal). */
export function isProposalQuoteStatus(status: string) {
  return status === "DRAFT" || status === "SENT";
}

/** Contract signed — deposit may still be due or processing. */
export function isSignedQuoteStatus(status: string) {
  return status === "SIGNED";
}

/** Deposit paid / order confirmed. */
export function isAcceptedQuoteStatus(status: string) {
  return status === "ACCEPTED";
}

/** Signed or accepted — site/contact locked; payment may be available or done. */
export function isContractLockedQuoteStatus(status: string) {
  return status === "SIGNED" || status === "ACCEPTED";
}

/** Eligible to pay the deposit. */
export function isPayableQuoteStatus(status: string) {
  return status === "SIGNED";
}
