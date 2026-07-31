"use client";

import { usePortalNavigation } from "@/components/portal/portal-navigation-loader";
import { usePortalToast } from "@/components/portal/portal-toast";
import { QuoteContactFields } from "@/components/quotes/quote-contact-fields";
import type { QuoteFootingType } from "@/constants/footing-price-fields";
import type { BuildingFormState } from "@/domain/building-form";
import { useQuoteContactForm } from "@/hooks/use-quote-contact-form";
import type { PortalUser } from "@/lib/portal-auth";
import { normalizeCityForState } from "@/lib/us-cities";
import {
  EMPTY_PORTAL_QUOTE_FORM_DATA,
  normalizePortalQuoteFormData,
  type PortalQuoteFormData,
} from "@/lib/quote-contact-validation";
import { rememberPortalAuthReturn } from "@/lib/portal-auth-return";
import {
  clearPortalQuoteDraft,
  readPortalQuoteDraft,
  writePortalQuoteDraftContact,
} from "@/lib/portal-quote-draft";
import { createPortalQuoteSchema } from "@/server/quotes/quote.schema";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { ZodIssue } from "zod";

type PortalQuoteRequestFormProps = {
  buildings: BuildingFormState[];
  productSlug: string;
  user: PortalUser;
  returnPath: string;
};

function issuesToFieldErrors(issues: ZodIssue[]) {
  const errors: Record<string, string> = {};
  for (const issue of issues) {
    const path = issue.path.map(String).join(".");
    if (!errors[path]) {
      errors[path] = issue.message;
    }
  }
  return errors;
}

function createInitialContact(
  user: PortalUser,
  draftContact?: Partial<PortalQuoteFormData>,
): PortalQuoteFormData {
  const base: PortalQuoteFormData = {
    ...EMPTY_PORTAL_QUOTE_FORM_DATA,
    customerName: user.name,
    email: user.email,
    city: normalizeCityForState("", ""),
    customerCity: normalizeCityForState("", ""),
  };

  if (!draftContact) {
    return base;
  }

  return normalizePortalQuoteFormData({
    ...base,
    ...draftContact,
    customerName: draftContact.customerName || user.name,
    email: draftContact.email || user.email,
  });
}

function buildingToPayload(building: BuildingFormState) {
  return {
    productCode: building.productCode,
    structureType: building.structureType,
    parkingSpaces: building.parkingSpaces,
    solarOrNonSolar: building.solarOrNonSolar as "Solar" | "Shadow" | undefined,
    solarPanelSelected: building.solarPanelSelected as "Yes" | "No" | undefined,
    solarPanelWidthIn: building.solarPanelWidthIn,
    solarPanelLengthIn: building.solarPanelLengthIn,
    prevailingWage: building.prevailingWage,
    footingType: building.footingType as QuoteFootingType,
    spreadFootingDepth: building.spreadFootingDepth,
    finish: building.finish,
    color: building.color,
    trim: building.trim,
    angleDegrees: building.angleDegrees,
    clearHeightFt: building.clearHeightFt,
  };
}

export function PortalQuoteRequestForm({
  buildings,
  productSlug,
  user,
  returnPath,
}: PortalQuoteRequestFormProps) {
  const router = useRouter();
  const { notify } = usePortalToast();
  const { startNavigation } = usePortalNavigation();
  const sectionRef = useRef<HTMLElement>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const draftContact = useRef(
    readPortalQuoteDraft(productSlug, {})?.contact,
  );

  const {
    contact,
    contactRef,
    showFieldError,
    updateContactField,
    handleContactFieldBlur,
    handleStateChange,
    handleCustomerStateChange,
    markAllTouched,
    getContactFieldErrors,
    setFieldErrors,
  } = useQuoteContactForm({
    mode: "portal",
    defaults: createInitialContact(user, draftContact.current),
    applyProjectContext: false,
  });

  const loginHref = `/login?from=${encodeURIComponent(returnPath)}`;

  useEffect(() => {
    sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  useEffect(() => {
    writePortalQuoteDraftContact(productSlug, contact);
  }, [productSlug, contact]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    setLoading(true);
    setError(null);
    markAllTouched();

    const payload = {
      ...contactRef.current,
      buildings: buildings.map(buildingToPayload),
    };

    const contactErrors = getContactFieldErrors();
    const parsed = createPortalQuoteSchema.safeParse(payload);
    if (!parsed.success) {
      setFieldErrors({ ...contactErrors, ...issuesToFieldErrors(parsed.error.issues) });
      setError("Please fix the highlighted fields.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/portal/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      if (response.status === 401) {
        notify({ type: "error", message: "Your session expired. Please sign in again." });
        rememberPortalAuthReturn(returnPath);
        router.push(loginHref);
        return;
      }

      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        if (body.details?.fieldErrors) {
          const apiErrors: Record<string, string> = {};
          for (const [key, messages] of Object.entries(body.details.fieldErrors)) {
            const first = (messages as string[] | undefined)?.[0];
            if (first) apiErrors[key] = first;
          }
          setFieldErrors(apiErrors);
        }
        throw new Error(body.error ?? "Failed to create quote");
      }

      const quote = await response.json();
      clearPortalQuoteDraft(productSlug);
      notify({ type: "success", message: "Quote saved to your quotes." });
      startNavigation(`/quotes/${quote.id}`);
      router.push(`/quotes/${quote.id}`);
      router.refresh();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Failed to create quote");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      ref={sectionRef}
      className="portal-build-quote-card"
      aria-labelledby="portal-quote-request-heading"
    >
      <header className="portal-build-quote-card-header">
        <div>
          <span className="portal-eyebrow">Next step</span>
          <h2 id="portal-quote-request-heading" className="portal-build-quote-card-title">
            Get Live Quote
          </h2>
          <p className="portal-build-quote-card-desc">
            Add your site details. We&apos;ll save this configuration to your quotes workspace with a
            full price estimate.
          </p>
        </div>
      </header>

      <p className="portal-build-quote-address-notice">
        It is recommended that full address is provided in order for Next Span to provide a
        preliminary analysis on the type of soil at the site of installation from public records.
      </p>

      <form onSubmit={handleSubmit} className="portal-form mt-6 space-y-8" noValidate>
        <QuoteContactFields
          variant="portal"
          idPrefix="portal-quote"
          contact={contact}
          showFieldError={showFieldError}
          updateContactField={updateContactField}
          handleContactFieldBlur={handleContactFieldBlur}
          onStateChange={handleStateChange}
          onCustomerStateChange={handleCustomerStateChange}
        />

        {error ? (
          <p className="portal-form-error" role="alert">
            {error}
          </p>
        ) : null}

        <div className="portal-build-quote-submit">
          <button
            type="submit"
            className="portal-build-live-quote-btn"
            disabled={loading}
          >
            {loading ? "Getting quote…" : "Get Quote"}
          </button>
        </div>
      </form>
    </section>
  );
}
