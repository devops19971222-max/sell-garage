/**
 * Portal contact email settings.
 * Env vars (see `.env.example`):
 * - PORTAL_CONTACT_INQUIRY_EMAIL — inquiry inbox (To)
 * - EMAIL_FROM_CONTACT — Resend From for contact mail
 *
 * Display email and documented inquiry fallback live in `@/constants/portal-contact`
 * (`PORTAL_CONTACT.email`) so public contact info and server defaults stay aligned.
 */

import { PORTAL_CONTACT } from "@/constants/portal-contact";

/** Documented fallback when EMAIL_FROM_CONTACT is unset. */
export const DEFAULT_EMAIL_FROM_CONTACT =
  "NextSpan <contact@messages.nextspanstructures.com>";

export function getPortalContactInquiryEmail(): string {
  return process.env.PORTAL_CONTACT_INQUIRY_EMAIL?.trim() || PORTAL_CONTACT.email;
}

export function getPortalContactFromAddress(): string {
  return process.env.EMAIL_FROM_CONTACT?.trim() || DEFAULT_EMAIL_FROM_CONTACT;
}
