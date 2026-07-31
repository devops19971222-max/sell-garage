import type {
  PortalQuoteFieldKey,
  PortalQuoteFormData,
  QuoteContactFieldKey,
  QuoteContactFormData,
} from "@/lib/quote-contact-validation";

export type QuoteContactFieldsVariant = "backoffice" | "portal";

export type QuoteContactFieldsProps = {
  variant: QuoteContactFieldsVariant;
  idPrefix?: string;
  portalSections?: "site" | "contact";
  contact: QuoteContactFormData | PortalQuoteFormData;
  showFieldError: (
    key: QuoteContactFieldKey | PortalQuoteFieldKey,
  ) => string | undefined;
  updateContactField: <
    K extends QuoteContactFieldKey | PortalQuoteFieldKey,
  >(
    key: K,
    value: (QuoteContactFormData & PortalQuoteFormData)[K],
    options?: {
      revalidateKeys?: (QuoteContactFieldKey | PortalQuoteFieldKey)[];
    },
  ) => void;
  handleContactFieldBlur: (
    key: QuoteContactFieldKey | PortalQuoteFieldKey,
  ) => void;
  onStateChange: (state: string) => void;
  onCustomerStateChange: (state: string) => void;
};
