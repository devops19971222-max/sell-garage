"use client";

import { CustomerContactFields } from "@/components/quotes/contact-fields/customer-contact-fields";
import { PortalYesNoField } from "@/components/quotes/contact-fields/portal-yes-no-field";
import { SiteProjectFields } from "@/components/quotes/contact-fields/site-project-fields";
import type { QuoteContactFieldsProps } from "@/components/quotes/contact-fields/types";
import type { PortalQuoteFormData } from "@/lib/quote-contact-validation";
import { cn } from "@/lib/utils";

export type { QuoteContactFieldsProps } from "@/components/quotes/contact-fields/types";

export function QuoteContactFields({
  variant,
  idPrefix = "",
  portalSections,
  contact,
  showFieldError,
  updateContactField,
  handleContactFieldBlur,
  onStateChange,
  onCustomerStateChange,
}: QuoteContactFieldsProps) {
  const prefix = idPrefix ? `${idPrefix}-` : "";
  const isPortal = variant === "portal";
  const readOnlyInputClass = isPortal ? "portal-input is-readonly" : "field-input opacity-70";

  const siteSectionClass = isPortal
    ? "portal-build-quote-section"
    : "relative grid items-start gap-x-4 gap-y-4 md:grid-cols-2";
  const customerSectionClass = siteSectionClass;
  const gridClass = isPortal ? "portal-build-quote-grid" : "contents";
  const fieldClass = isPortal ? "portal-field" : "quote-form-field text-sm";
  const labelClass = isPortal ? "portal-label" : "text-paper-dk";
  const inputClass = isPortal ? "portal-input" : "field-input";
  const sectionTitleClass = isPortal
    ? "portal-build-quote-section-title"
    : "text-sm font-semibold tracking-wide text-accent-lt uppercase md:col-span-2";
  const sectionHintClass = isPortal
    ? "portal-build-quote-section-hint"
    : "text-xs text-muted md:col-span-2";

  function fieldId(key: string) {
    return `${prefix}${key}`;
  }

  const portalContact = isPortal ? (contact as PortalQuoteFormData) : null;

  const portalDeliveryToggles =
    isPortal && portalContact ? (
      <div className="portal-build-quote-yesno-group portal-field-span-2">
        <PortalYesNoField
          id={fieldId("deliveredOnSite")}
          label="Delivered On Site"
          value={portalContact.deliveredOnSite}
          onChange={(value) => updateContactField("deliveredOnSite", value)}
          onBlur={() => handleContactFieldBlur("deliveredOnSite")}
          error={showFieldError("deliveredOnSite")}
        />
        <PortalYesNoField
          id={fieldId("installedOnSite")}
          label="Installed on Site"
          value={portalContact.installedOnSite}
          onChange={(value) => updateContactField("installedOnSite", value)}
          onBlur={() => handleContactFieldBlur("installedOnSite")}
          error={showFieldError("installedOnSite")}
        />
      </div>
    ) : null;

  const sharedSiteProjectProps = {
    variant,
    idPrefix,
    portalSections,
    contact,
    showFieldError,
    updateContactField,
    handleContactFieldBlur,
    onStateChange,
    fieldClass,
    labelClass,
    inputClass,
    readOnlyInputClass,
    sectionTitleClass,
    sectionHintClass,
  } as const;

  const customerFields = (
    <CustomerContactFields
      variant={variant}
      idPrefix={idPrefix}
      portalSections={portalSections}
      contact={contact}
      showFieldError={showFieldError}
      updateContactField={updateContactField}
      handleContactFieldBlur={handleContactFieldBlur}
      onStateChange={onStateChange}
      onCustomerStateChange={onCustomerStateChange}
    />
  );

  if (isPortal) {
    if (portalSections === "contact") {
      return (
        <div className={siteSectionClass}>
          <div className={cn(gridClass, "portal-build-quote-grid--form")}>{customerFields}</div>
        </div>
      );
    }

    return (
      <div className={siteSectionClass}>
        <div className={cn(gridClass, "portal-build-quote-grid--form")}>
          {portalSections === "site" ? null : portalDeliveryToggles}
          <SiteProjectFields {...sharedSiteProjectProps} parts="both" />
        </div>
      </div>
    );
  }

  return (
    <>
      <section className={siteSectionClass}>
        <SiteProjectFields {...sharedSiteProjectProps} parts="project" />
      </section>
      <section className={siteSectionClass}>
        <SiteProjectFields {...sharedSiteProjectProps} parts="site" />
      </section>
      <section className={customerSectionClass}>{customerFields}</section>
    </>
  );
}
