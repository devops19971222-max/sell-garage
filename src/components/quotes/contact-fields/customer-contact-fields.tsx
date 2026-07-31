import { PortalComboSelect } from "@/components/portal/portal-combo-select";
import { PortalUsCitySelect } from "@/components/portal/portal-us-city-select";
import { US_STATE_CODES, US_STATE_NAMES } from "@/constants/us-states";
import { ContactFieldError } from "@/components/quotes/contact-fields/field-error";
import type { QuoteContactFieldsProps } from "@/components/quotes/contact-fields/types";
import {
  formatUsInteriorNumberInput,
  formatUsPhoneInput,
  formatUsZipInput,
} from "@/lib/format-us-contact";
import type {
  PortalQuoteFieldKey,
  QuoteContactFieldKey,
} from "@/lib/quote-contact-validation";
import { cn } from "@/lib/utils";

export function CustomerContactFields({
  variant,
  idPrefix = "",
  portalSections,
  contact,
  showFieldError,
  updateContactField,
  handleContactFieldBlur,
  onCustomerStateChange,
}: QuoteContactFieldsProps) {
  const prefix = idPrefix ? `${idPrefix}-` : "";
  const isPortal = variant === "portal";
  const isPortalContactEdit =
    isPortal && portalSections === "contact";
  const readOnlyInputClass = isPortal
    ? "portal-input is-readonly"
    : "field-input opacity-70";
  const fieldClass = isPortal
    ? "portal-field"
    : "quote-form-field text-sm";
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

  function errorId(key: string) {
    return `${prefix}${key}-error`;
  }

  function inputProps(
    key: QuoteContactFieldKey | PortalQuoteFieldKey,
  ) {
    const error = showFieldError(key);
    return {
      id: fieldId(key),
      "aria-invalid": Boolean(error),
      "aria-describedby": error ? errorId(key) : undefined,
    };
  }

  const stateOptions = US_STATE_CODES.map((code) => ({
    value: code,
    label: `${code} — ${US_STATE_NAMES[code]}`,
  }));

  return (
    <>
      <h3
        className={cn(
          sectionTitleClass,
          isPortal && "portal-field-span-2",
          !isPortal && "md:col-span-2",
        )}
      >
        Customer
      </h3>
      <p
        className={cn(
          sectionHintClass,
          isPortal && "portal-field-span-2",
          !isPortal && "md:col-span-2",
        )}
      >
        {isPortalContactEdit
          ? "Update your contact details. Full name and email cannot be changed here. State and city are required."
          : "US contact details — contact name, company, address, telephone, and email are required."}
      </p>

      <div className={fieldClass}>
        <label
          htmlFor={fieldId("customerName")}
          className={labelClass}
        >
          {isPortal ? "Full name" : "Contact Name"}
        </label>
        <input
          {...inputProps("customerName")}
          className={
            isPortalContactEdit ? readOnlyInputClass : inputClass
          }
          value={contact.customerName}
          onChange={(event) =>
            updateContactField("customerName", event.target.value)
          }
          onBlur={() => handleContactFieldBlur("customerName")}
          autoComplete="name"
          minLength={isPortalContactEdit ? undefined : 2}
          readOnly={isPortalContactEdit}
          required={!isPortal && !isPortalContactEdit}
        />
        <ContactFieldError
          message={showFieldError("customerName")}
          id={errorId("customerName")}
          variant={variant}
        />
      </div>

      <div className={fieldClass}>
        <label
          htmlFor={fieldId("customerCompany")}
          className={labelClass}
        >
          Company name
        </label>
        <input
          {...inputProps("customerCompany")}
          className={inputClass}
          value={contact.customerCompany}
          onChange={(event) =>
            updateContactField("customerCompany", event.target.value)
          }
          onBlur={() => handleContactFieldBlur("customerCompany")}
          autoComplete="organization"
          required={!isPortal && !isPortalContactEdit}
        />
        <ContactFieldError
          message={showFieldError("customerCompany")}
          id={errorId("customerCompany")}
          variant={variant}
        />
      </div>

      <div
        className={cn(
          fieldClass,
          isPortal ? "portal-field-span-2" : "md:col-span-2",
        )}
      >
        <label
          htmlFor={fieldId("customerAddress")}
          className={labelClass}
        >
          Address (number and street name)
        </label>
        <input
          {...inputProps("customerAddress")}
          className={inputClass}
          value={contact.customerAddress}
          onChange={(event) =>
            updateContactField("customerAddress", event.target.value)
          }
          onBlur={() => handleContactFieldBlur("customerAddress")}
          autoComplete="billing street-address"
          minLength={isPortalContactEdit ? undefined : 2}
          placeholder="40475 Encyclopedia Circle"
          required={!isPortal && !isPortalContactEdit}
        />
        <ContactFieldError
          message={showFieldError("customerAddress")}
          id={errorId("customerAddress")}
          variant={variant}
        />
      </div>

      <div className={fieldClass}>
        <label
          htmlFor={fieldId("customerState")}
          className={labelClass}
        >
          State{isPortalContactEdit ? " *" : ""}
        </label>
        <PortalComboSelect
          id={fieldId("customerState")}
          value={contact.customerState}
          options={stateOptions}
          theme={variant}
          onChange={onCustomerStateChange}
          onBlur={() => handleContactFieldBlur("customerState")}
          invalid={Boolean(showFieldError("customerState"))}
          placeholder="Type or select a state"
          aria-describedby={
            showFieldError("customerState")
              ? errorId("customerState")
              : undefined
          }
        />
        <ContactFieldError
          message={showFieldError("customerState")}
          id={errorId("customerState")}
          variant={variant}
        />
      </div>

      <div className={fieldClass}>
        <label
          htmlFor={fieldId("customerCity")}
          className={labelClass}
        >
          City{isPortalContactEdit ? " *" : ""}
        </label>
        <PortalUsCitySelect
          id={fieldId("customerCity")}
          stateCode={contact.customerState}
          value={contact.customerCity}
          theme={variant}
          onChange={(city) =>
            updateContactField("customerCity", city)
          }
          onBlur={() => handleContactFieldBlur("customerCity")}
          error={showFieldError("customerCity")}
        />
        <ContactFieldError
          message={showFieldError("customerCity")}
          id={errorId("customerCity")}
          variant={variant}
        />
      </div>

      <div className={fieldClass}>
        <label
          htmlFor={fieldId("customerZipCode")}
          className={labelClass}
        >
          ZIP code
        </label>
        <input
          {...inputProps("customerZipCode")}
          className={cn(inputClass, "tabular-nums")}
          value={contact.customerZipCode}
          onChange={(event) =>
            updateContactField(
              "customerZipCode",
              formatUsZipInput(event.target.value),
            )
          }
          onBlur={() => handleContactFieldBlur("customerZipCode")}
          inputMode="numeric"
          autoComplete="billing postal-code"
          placeholder="12345 or 12345-6789"
          maxLength={10}
          required={!isPortal && !isPortalContactEdit}
        />
        <ContactFieldError
          message={showFieldError("customerZipCode")}
          id={errorId("customerZipCode")}
          variant={variant}
        />
      </div>

      <div className={fieldClass}>
        <label
          htmlFor={fieldId("customerInteriorNumber")}
          className={labelClass}
        >
          Interior number
        </label>
        <input
          {...inputProps("customerInteriorNumber")}
          className={cn(inputClass, "tabular-nums")}
          value={contact.customerInteriorNumber}
          onChange={(event) =>
            updateContactField(
              "customerInteriorNumber",
              formatUsInteriorNumberInput(event.target.value),
            )
          }
          onBlur={() =>
            handleContactFieldBlur("customerInteriorNumber")
          }
          autoComplete="address-line2"
          placeholder="Optional: NA if not applicable"
          maxLength={20}
        />
        <ContactFieldError
          message={showFieldError("customerInteriorNumber")}
          id={errorId("customerInteriorNumber")}
          variant={variant}
        />
      </div>

      <div className={fieldClass}>
        <label
          htmlFor={fieldId("telephone")}
          className={labelClass}
        >
          Telephone
        </label>
        <input
          {...inputProps("telephone")}
          className={cn(inputClass, "tabular-nums")}
          type="tel"
          value={contact.telephone}
          onChange={(event) =>
            updateContactField(
              "telephone",
              formatUsPhoneInput(event.target.value),
            )
          }
          onBlur={() => handleContactFieldBlur("telephone")}
          autoComplete="tel"
          placeholder="+1 (555) 555-5555"
          required={!isPortal && !isPortalContactEdit}
        />
        <ContactFieldError
          message={showFieldError("telephone")}
          id={errorId("telephone")}
          variant={variant}
        />
      </div>

      <div
        className={cn(
          fieldClass,
          isPortal ? "portal-field-span-2" : "md:col-span-2",
        )}
      >
        <label htmlFor={fieldId("email")} className={labelClass}>
          Email
        </label>
        <input
          {...inputProps("email")}
          className={
            isPortalContactEdit ? readOnlyInputClass : inputClass
          }
          type="email"
          value={contact.email}
          onChange={(event) =>
            updateContactField("email", event.target.value.trim())
          }
          onBlur={() => handleContactFieldBlur("email")}
          autoComplete="email"
          readOnly={isPortalContactEdit}
          required={!isPortal && !isPortalContactEdit}
        />
        <ContactFieldError
          message={showFieldError("email")}
          id={errorId("email")}
          variant={variant}
        />
      </div>
    </>
  );
}
