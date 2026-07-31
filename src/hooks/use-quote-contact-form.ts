"use client";

import {
  getPortalQuoteCustomerFieldError,
  getPortalQuoteCustomerFieldErrors,
  getPortalQuoteFieldError,
  getPortalQuoteFieldErrors,
  getPortalQuoteSiteFieldError,
  getPortalQuoteSiteFieldErrors,
  getQuoteContactFieldError,
  getQuoteContactFieldErrors,
  normalizePortalQuoteFormData,
  normalizeQuoteContactFormData,
  PORTAL_QUOTE_CUSTOMER_EDIT_FIELD_KEYS,
  PORTAL_QUOTE_FIELD_KEYS,
  PORTAL_QUOTE_SITE_FIELD_KEYS,
  QUOTE_CONTACT_FIELD_KEYS,
  type PortalQuoteCustomerFieldKey,
  type PortalQuoteFieldKey,
  type PortalQuoteFormData,
  type PortalQuoteSiteFieldKey,
  type QuoteContactFieldKey,
  type QuoteContactFormData,
} from "@/lib/quote-contact-validation";
import { mergeProjectDefaults } from "@/lib/project-context";
import { normalizeCityForState } from "@/lib/us-cities";
import { useEffect, useRef, useState } from "react";

export function allQuoteContactFieldsTouched(): Record<QuoteContactFieldKey, boolean> {
  return Object.fromEntries(QUOTE_CONTACT_FIELD_KEYS.map((key) => [key, true])) as Record<
    QuoteContactFieldKey,
    boolean
  >;
}

export function allPortalQuoteFieldsTouched(): Record<PortalQuoteFieldKey, boolean> {
  return Object.fromEntries(PORTAL_QUOTE_FIELD_KEYS.map((key) => [key, true])) as Record<
    PortalQuoteFieldKey,
    boolean
  >;
}

type UseQuoteContactFormOptions =
  | {
      mode?: "full";
      defaults: QuoteContactFormData;
      validationProfile?: "full";
      applyProjectContext?: boolean;
    }
  | {
      mode: "portal";
      defaults: PortalQuoteFormData;
      validationProfile?: "portal" | "portal-site" | "portal-contact";
      applyProjectContext?: boolean;
    };

function getPortalFieldError(
  profile: "portal" | "portal-site" | "portal-contact",
  key: QuoteContactFieldKey | PortalQuoteFieldKey,
  data: PortalQuoteFormData,
) {
  if (profile === "portal-site") {
    return getPortalQuoteSiteFieldError(key as PortalQuoteSiteFieldKey, data);
  }
  if (profile === "portal-contact") {
    return getPortalQuoteCustomerFieldError(key as PortalQuoteCustomerFieldKey, data);
  }
  return getPortalQuoteFieldError(key as PortalQuoteFieldKey, data);
}

function getPortalFieldErrors(
  profile: "portal" | "portal-site" | "portal-contact",
  data: PortalQuoteFormData,
) {
  if (profile === "portal-site") {
    return getPortalQuoteSiteFieldErrors(data);
  }
  if (profile === "portal-contact") {
    return getPortalQuoteCustomerFieldErrors(data);
  }
  return getPortalQuoteFieldErrors(data);
}

export function useQuoteContactForm(options: UseQuoteContactFormOptions) {
  const mode = options.mode ?? "full";
  const applyProjectContext = options.applyProjectContext ?? true;
  const validationProfile =
    mode === "portal" ? (options.validationProfile ?? "portal") : (options.validationProfile ?? "full");
  const defaultsRef = useRef(
    mode === "portal"
      ? normalizePortalQuoteFormData(options.defaults)
      : normalizeQuoteContactFormData(options.defaults),
  );
  const [contact, setContact] = useState(() => defaultsRef.current);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [touchedFields, setTouchedFields] = useState<
    Partial<Record<QuoteContactFieldKey | PortalQuoteFieldKey, boolean>>
  >({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const contactRef = useRef(contact);
  contactRef.current = contact;

  useEffect(() => {
    const merged =
      mode === "portal"
        ? normalizePortalQuoteFormData(
            applyProjectContext
              ? mergeProjectDefaults(defaultsRef.current)
              : defaultsRef.current,
          )
        : normalizeQuoteContactFormData(
            applyProjectContext
              ? mergeProjectDefaults(defaultsRef.current)
              : defaultsRef.current,
          );
    const nextContact = {
      ...merged,
      city: normalizeCityForState(merged.state, merged.city),
      customerCity: normalizeCityForState(merged.customerState, merged.customerCity),
    };

    contactRef.current = nextContact;
    setContact(nextContact);
  }, [mode, applyProjectContext]);

  function showFieldError(key: QuoteContactFieldKey | PortalQuoteFieldKey) {
    if (!touchedFields[key] && !submitAttempted) return undefined;
    return fieldErrors[key];
  }

  function setContactFieldError(
    key: QuoteContactFieldKey | PortalQuoteFieldKey,
    nextContact: QuoteContactFormData | PortalQuoteFormData,
  ) {
    const message =
      mode === "portal"
        ? getPortalFieldError(
            validationProfile as "portal" | "portal-site" | "portal-contact",
            key,
            nextContact as PortalQuoteFormData,
          )
        : getQuoteContactFieldError(key as QuoteContactFieldKey, nextContact as QuoteContactFormData);
    setFieldErrors((current) => {
      const next = { ...current };
      if (message) next[key] = message;
      else delete next[key];
      return next;
    });
  }

  function handleContactFieldBlur(key: QuoteContactFieldKey | PortalQuoteFieldKey) {
    setTouchedFields((current) => ({ ...current, [key]: true }));
    setContactFieldError(key, contactRef.current);
  }

  function updateContactField<K extends QuoteContactFieldKey | PortalQuoteFieldKey>(
    key: K,
    value: (QuoteContactFormData & PortalQuoteFormData)[K],
    options?: { revalidateKeys?: (QuoteContactFieldKey | PortalQuoteFieldKey)[] },
  ) {
    const nextContact = { ...contactRef.current, [key]: value };
    contactRef.current = nextContact;
    setContact(nextContact);

    const keysToValidate = new Set<QuoteContactFieldKey | PortalQuoteFieldKey>([
      ...(options?.revalidateKeys ?? []),
      ...(touchedFields[key] || submitAttempted ? [key] : []),
    ]);

    for (const validateKey of keysToValidate) {
      setContactFieldError(validateKey, nextContact);
    }
  }

  function clearFieldError(key: string) {
    setFieldErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function handleStateChange(state: string) {
    const nextContact = {
      ...contactRef.current,
      state,
      city: normalizeCityForState(state, contactRef.current.city),
    };
    contactRef.current = nextContact;
    setContact(nextContact);
    clearFieldError("state");
    if (touchedFields.city || submitAttempted) {
      setContactFieldError("city", nextContact);
    }
  }

  function markAllTouched() {
    setSubmitAttempted(true);
    setTouchedFields(
      mode === "portal"
        ? validationProfile === "portal-site"
          ? (Object.fromEntries(PORTAL_QUOTE_SITE_FIELD_KEYS.map((key) => [key, true])) as Partial<
              Record<QuoteContactFieldKey | PortalQuoteFieldKey, boolean>
            >)
          : validationProfile === "portal-contact"
            ? (Object.fromEntries(
                PORTAL_QUOTE_CUSTOMER_EDIT_FIELD_KEYS.map((key) => [key, true]),
              ) as Partial<Record<QuoteContactFieldKey | PortalQuoteFieldKey, boolean>>)
            : allPortalQuoteFieldsTouched()
        : allQuoteContactFieldsTouched(),
    );
  }

  function getContactFieldErrors() {
    return mode === "portal"
      ? getPortalFieldErrors(
          validationProfile as "portal" | "portal-site" | "portal-contact",
          contactRef.current as PortalQuoteFormData,
        )
      : getQuoteContactFieldErrors(contactRef.current as QuoteContactFormData);
  }

  function handleCustomerStateChange(state: string) {
    const nextContact = {
      ...contactRef.current,
      customerState: state,
      customerCity: normalizeCityForState(state, contactRef.current.customerCity),
    };
    contactRef.current = nextContact;
    setContact(nextContact);
    clearFieldError("customerState");
    if (touchedFields.customerCity || submitAttempted) {
      setContactFieldError("customerCity", nextContact);
    }
  }

  return {
    contact,
    contactRef,
    fieldErrors,
    setFieldErrors,
    submitAttempted,
    setSubmitAttempted,
    showFieldError,
    updateContactField,
    handleContactFieldBlur,
    handleStateChange,
    handleCustomerStateChange,
    markAllTouched,
    getContactFieldErrors,
  };
}
