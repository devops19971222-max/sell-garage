"use client";

import { usePortalToast } from "@/components/portal/portal-toast";
import { QuoteContactFields } from "@/components/quotes/quote-contact-fields";
import { useQuoteContactForm } from "@/hooks/use-quote-contact-form";
import type { PortalQuoteFormData } from "@/lib/quote-contact-validation";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export type PortalQuoteEditSection = "site" | "contact";

type PortalQuoteEditModalProps = {
  open: boolean;
  section: PortalQuoteEditSection;
  quoteId: string;
  defaults: PortalQuoteFormData;
  onClose: () => void;
};

const SECTION_COPY: Record<
  PortalQuoteEditSection,
  { title: string; validationProfile: "portal-site" | "portal-contact" }
> = {
  site: {
    title: "Edit site address",
    validationProfile: "portal-site",
  },
  contact: {
    title: "Edit contact",
    validationProfile: "portal-contact",
  },
};

export function PortalQuoteEditModal({
  open,
  section,
  quoteId,
  defaults,
  onClose,
}: PortalQuoteEditModalProps) {
  const router = useRouter();
  const { notify } = usePortalToast();
  const [loading, setLoading] = useState(false);
  const copy = SECTION_COPY[section];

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
    defaults,
    validationProfile: copy.validationProfile,
    applyProjectContext: false,
  });

  useEffect(() => {
    if (!open) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    markAllTouched();

    const contactErrors = getContactFieldErrors();
    if (Object.keys(contactErrors).length > 0) {
      setFieldErrors(contactErrors);
      return;
    }

    const payload =
      section === "site"
        ? {
            section: "site" as const,
            projectName: contactRef.current.projectName,
            streetName: contactRef.current.streetName,
            exteriorNumber: contactRef.current.exteriorNumber,
            city: contactRef.current.city,
            state: contactRef.current.state,
            zipCode: contactRef.current.zipCode,
            deliveryReference: contactRef.current.deliveryReference,
            deliveryOther: contactRef.current.deliveryOther,
          }
        : {
            section: "contact" as const,
            customerCompany: contactRef.current.customerCompany,
            customerAddress: contactRef.current.customerAddress,
            customerCity: contactRef.current.customerCity,
            customerState: contactRef.current.customerState,
            customerZipCode: contactRef.current.customerZipCode,
            customerInteriorNumber: contactRef.current.customerInteriorNumber,
            telephone: contactRef.current.telephone,
          };

    try {
      setLoading(true);
      const response = await fetch(`/api/portal/quotes/${quoteId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        if (body.details?.fieldErrors) {
          const apiErrors: Record<string, string> = {};
          for (const [key, messages] of Object.entries(body.details.fieldErrors)) {
            const first = (messages as string[] | undefined)?.[0];
            if (first) apiErrors[key] = first;
          }
          setFieldErrors({ ...contactErrors, ...apiErrors });
        }
        throw new Error(body.error ?? "Failed to update quote");
      }

      notify({
        type: "success",
        message: section === "site" ? "Site address updated." : "Contact information updated.",
      });
      onClose();
      router.refresh();
    } catch (error) {
      notify({
        type: "error",
        message: error instanceof Error ? error.message : "Failed to update quote",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="portal-quote-modal-root">
      <button
        type="button"
        aria-label="Close dialog"
        className="portal-quote-modal-backdrop"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="portal-quote-edit-title"
        className="portal-quote-modal"
      >
        <header className="portal-quote-modal-header">
          <h2 id="portal-quote-edit-title" className="portal-quote-modal-title">
            {copy.title}
          </h2>
        </header>

        <form onSubmit={handleSubmit} className="portal-form" noValidate>
          <QuoteContactFields
            key={`${section}-${quoteId}`}
            variant="portal"
            portalSections={section}
            idPrefix={`portal-quote-edit-${section}`}
            contact={contact}
            showFieldError={showFieldError}
            updateContactField={updateContactField}
            handleContactFieldBlur={handleContactFieldBlur}
            onStateChange={handleStateChange}
            onCustomerStateChange={handleCustomerStateChange}
          />

          <div className="portal-quote-modal-actions">
            <button
              type="submit"
              className="portal-build-live-quote-btn portal-quote-modal-save"
              disabled={loading}
            >
              {loading ? "Saving…" : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
