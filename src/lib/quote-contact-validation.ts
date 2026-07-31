/**
 * Barrel re-export for quote/portal contact validation.
 * Prefer `@/lib/format-us-contact` for client-only phone/ZIP masking.
 */

export {
  US_ZIP_REGEX,
  US_PHONE_REGEX,
  US_EXTERIOR_NUMBER_REGEX,
  US_INTERIOR_NUMBER_REGEX,
  normalizeUsPhoneDigits,
  formatUsPhoneForDisplay,
  formatUsPhoneInput,
  formatUsZipInput,
  formatUsExteriorNumberInput,
  formatUsInteriorNumberInput,
} from "@/lib/format-us-contact";

export {
  quoteContactFieldsObjectSchema,
  validateUsCityInState,
  validateCustomerCityInState,
  quoteContactFieldsSchema,
  type QuoteContactFields,
  QUOTE_CONTACT_FIELD_KEYS,
  type QuoteContactFieldKey,
  type QuoteContactFormData,
  EMPTY_QUOTE_CONTACT_FORM_DATA,
  normalizeQuoteContactFormData,
  getQuoteContactFieldError,
  getQuoteContactFieldErrors,
} from "@/lib/quote-contact-schema";

export {
  type PortalQuoteFormData,
  PORTAL_QUOTE_FIELD_KEYS,
  type PortalQuoteFieldKey,
  EMPTY_PORTAL_QUOTE_FORM_DATA,
  validatePortalOptionalContactFields,
  validatePortalDeliveryToggles,
  portalQuoteContactFieldsObjectSchema,
  portalQuoteContactFieldsSchema,
  normalizePortalQuoteFormData,
  getPortalQuoteFieldError,
  getPortalQuoteFieldErrors,
  PORTAL_QUOTE_SITE_FIELD_KEYS,
  type PortalQuoteSiteFieldKey,
  PORTAL_QUOTE_CUSTOMER_FIELD_KEYS,
  type PortalQuoteCustomerFieldKey,
  PORTAL_QUOTE_CUSTOMER_EDIT_FIELD_KEYS,
  type PortalQuoteCustomerEditFieldKey,
  portalQuoteSiteFieldsObjectSchema,
  updatePortalQuoteSiteSchema,
  updatePortalQuoteContactFieldsObjectSchema,
  validatePortalOptionalCustomerFields,
  updatePortalQuoteContactSchema,
  type UpdatePortalQuoteSiteInput,
  type UpdatePortalQuoteContactInput,
  getPortalQuoteSiteFieldError,
  getPortalQuoteSiteFieldErrors,
  getPortalQuoteCustomerFieldError,
  getPortalQuoteCustomerFieldErrors,
} from "@/lib/portal-quote-schema";
