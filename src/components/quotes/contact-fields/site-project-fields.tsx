import { PortalComboSelect } from "@/components/portal/portal-combo-select";
import { PortalUsCitySelect } from "@/components/portal/portal-us-city-select";
import { US_STATE_CODES, US_STATE_NAMES } from "@/constants/us-states";
import { ContactFieldError } from "@/components/quotes/contact-fields/field-error";
import type { QuoteContactFieldsProps } from "@/components/quotes/contact-fields/types";
import {
  formatUsExteriorNumberInput,
  formatUsZipInput,
} from "@/lib/format-us-contact";
import type {
  PortalQuoteFieldKey,
  QuoteContactFieldKey,
} from "@/lib/quote-contact-validation";
import { cn } from "@/lib/utils";

type SiteProjectFieldsProps = Pick<
  QuoteContactFieldsProps,
  | "variant"
  | "idPrefix"
  | "portalSections"
  | "contact"
  | "showFieldError"
  | "updateContactField"
  | "handleContactFieldBlur"
  | "onStateChange"
> & {
  /** `both` keeps portal grid order; backoffice renders project/site in separate sections. */
  parts?: "project" | "site" | "both";
  fieldClass: string;
  labelClass: string;
  inputClass: string;
  readOnlyInputClass: string;
  sectionTitleClass: string;
  sectionHintClass: string;
};

export function SiteProjectFields({
  variant,
  idPrefix = "",
  portalSections,
  contact,
  showFieldError,
  updateContactField,
  handleContactFieldBlur,
  onStateChange,
  parts = "both",
  fieldClass,
  labelClass,
  inputClass,
  readOnlyInputClass,
  sectionTitleClass,
  sectionHintClass,
}: SiteProjectFieldsProps) {
  const prefix = idPrefix ? `${idPrefix}-` : "";
  const isPortal = variant === "portal";
  const isPortalSiteEdit = isPortal && portalSections === "site";

  function fieldId(key: string) {
    return `${prefix}${key}`;
  }

  function errorId(key: string) {
    return `${prefix}${key}-error`;
  }

  function inputProps(key: QuoteContactFieldKey | PortalQuoteFieldKey) {
    const error = showFieldError(key);
    return {
      id: fieldId(key),
      "aria-invalid": Boolean(error) as boolean,
      "aria-describedby": error ? errorId(key) : undefined,
    };
  }

  const stateOptions = US_STATE_CODES.map((code) => ({
    value: code,
    label: `${code} — ${US_STATE_NAMES[code]}`,
  }));

  const showProject = parts === "project" || parts === "both";
  const showSite = parts === "site" || parts === "both";

  return (
    <>
      {showProject ? (
        <>
          {!isPortal ? (
            <>
              <h3 className={cn(sectionTitleClass, "md:col-span-2")}>Project</h3>
              <p className={cn(sectionHintClass, "md:col-span-2")}>
                Project name appears on the proposal header.
              </p>
            </>
          ) : null}

          <div className={cn(fieldClass, isPortal ? "portal-field-span-2" : "md:col-span-2")}>
            <label htmlFor={fieldId("projectName")} className={labelClass}>
              Project Name
            </label>
            <input
              {...inputProps("projectName")}
              className={inputClass}
              value={contact.projectName}
              onChange={(e) => updateContactField("projectName", e.target.value)}
              onBlur={() => handleContactFieldBlur("projectName")}
              placeholder="San Diego"
              minLength={isPortal ? undefined : 2}
              maxLength={200}
              required={!isPortal}
            />
            <ContactFieldError
              message={showFieldError("projectName")}
              id={errorId("projectName")}
              variant={variant}
            />
          </div>
        </>
      ) : null}

      {showSite ? (
        <>
      {!isPortal ? (
        <>
          <h3 className={cn(sectionTitleClass, "md:col-span-2")}>Site address</h3>
          <p className={cn(sectionHintClass, "md:col-span-2")}>
            US site address — required fields populate the Structures Delivery section of the
            proposal.
          </p>
        </>
      ) : null}

      <div className={cn(fieldClass, !isPortal && "md:col-span-1")}>
        <label htmlFor={fieldId("streetName")} className={labelClass}>
          Street name
        </label>
        <input
          {...inputProps("streetName")}
          className={inputClass}
          value={contact.streetName}
          onChange={(e) => updateContactField("streetName", e.target.value)}
          onBlur={() => handleContactFieldBlur("streetName")}
          autoComplete="address-line1"
          minLength={isPortal ? undefined : 2}
          required={!isPortal}
        />
        <ContactFieldError message={showFieldError("streetName")} id={errorId("streetName")} variant={variant} />
      </div>

      <div className={fieldClass}>
        <label htmlFor={fieldId("exteriorNumber")} className={labelClass}>
          Exterior number
        </label>
        <input
          {...inputProps("exteriorNumber")}
          className={cn(inputClass, "tabular-nums")}
          value={contact.exteriorNumber}
          onChange={(e) =>
            updateContactField("exteriorNumber", formatUsExteriorNumberInput(e.target.value))
          }
          onBlur={() => handleContactFieldBlur("exteriorNumber")}
          autoComplete="address-line2"
          placeholder="123, 12A, #4, etc."
          maxLength={20}
          required={!isPortal}
        />
        <ContactFieldError
          message={showFieldError("exteriorNumber")}
          id={errorId("exteriorNumber")}
          variant={variant}
        />
      </div>

      <div className={fieldClass}>
        <label htmlFor={fieldId("state")} className={labelClass}>
          State
          {isPortal ? <span className="portal-required-mark" aria-hidden="true">*</span> : null}
        </label>
        <PortalComboSelect
          id={fieldId("state")}
          value={contact.state}
          options={stateOptions}
          theme={variant}
          onChange={onStateChange}
          onBlur={() => handleContactFieldBlur("state")}
          invalid={Boolean(showFieldError("state"))}
          placeholder="Type or select a state"
          aria-describedby={showFieldError("state") ? errorId("state") : undefined}
          disabled={isPortalSiteEdit}
        />
        <ContactFieldError message={showFieldError("state")} id={errorId("state")} variant={variant} />
      </div>

      <div className={fieldClass}>
        <label htmlFor={fieldId("city")} className={labelClass}>
          City
          {isPortal ? <span className="portal-required-mark" aria-hidden="true">*</span> : null}
        </label>
        <PortalUsCitySelect
          id={fieldId("city")}
          stateCode={contact.state}
          value={contact.city}
          theme={variant}
          onChange={(city) => updateContactField("city", city)}
          onBlur={() => handleContactFieldBlur("city")}
          error={showFieldError("city")}
          disabled={isPortalSiteEdit}
        />
        <ContactFieldError message={showFieldError("city")} id={errorId("city")} variant={variant} />
      </div>

      <div className={cn(fieldClass, !isPortal && "md:col-span-2")}>
        <label htmlFor={fieldId("zipCode")} className={labelClass}>
          ZIP code
          {isPortal ? <span className="portal-required-mark" aria-hidden="true">*</span> : null}
        </label>
        <input
          {...inputProps("zipCode")}
          className={cn(
            isPortalSiteEdit ? readOnlyInputClass : inputClass,
            !isPortal && "max-w-xs",
            "tabular-nums",
          )}
          value={contact.zipCode}
          onChange={(e) => updateContactField("zipCode", formatUsZipInput(e.target.value))}
          onBlur={() => handleContactFieldBlur("zipCode")}
          inputMode="numeric"
          autoComplete="postal-code"
          placeholder="12345 or 12345-6789"
          maxLength={10}
          readOnly={isPortalSiteEdit}
          required
        />
        <ContactFieldError message={showFieldError("zipCode")} id={errorId("zipCode")} variant={variant} />
      </div>

      <div className={fieldClass}>
        <label htmlFor={fieldId("deliveryReference")} className={labelClass}>
          Reference
        </label>
        <input
          {...inputProps("deliveryReference")}
          className={inputClass}
          value={contact.deliveryReference}
          onChange={(e) => updateContactField("deliveryReference", e.target.value)}
          onBlur={() => handleContactFieldBlur("deliveryReference")}
          maxLength={200}
          placeholder="Optional delivery reference"
        />
        <ContactFieldError
          message={showFieldError("deliveryReference")}
          id={errorId("deliveryReference")}
          variant={variant}
        />
      </div>

      <div className={cn(fieldClass, isPortal ? "portal-field-span-2" : "md:col-span-2")}>
        <label htmlFor={fieldId("deliveryOther")} className={labelClass}>
          Other
        </label>
        <textarea
          {...inputProps("deliveryOther")}
          className={cn(inputClass, "min-h-[6rem] resize-y")}
          value={contact.deliveryOther}
          onChange={(e) => updateContactField("deliveryOther", e.target.value)}
          onBlur={() => handleContactFieldBlur("deliveryOther")}
          maxLength={200}
          rows={3}
          placeholder="Optional delivery notes"
        />
        <ContactFieldError
          message={showFieldError("deliveryOther")}
          id={errorId("deliveryOther")}
          variant={variant}
        />
      </div>
        </>
      ) : null}
    </>
  );
}
