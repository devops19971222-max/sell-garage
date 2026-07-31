import { cn } from "@/lib/utils";

export function PortalYesNoField({
  id,
  label,
  value,
  onChange,
  onBlur,
  error,
}: {
  id: string;
  label: string;
  value: boolean | null;
  onChange: (value: boolean) => void;
  onBlur: () => void;
  error?: string;
}) {
  return (
    <div className={cn("portal-build-quote-yesno-field", error && "is-invalid")}>
      <span className="portal-build-quote-yesno-label" id={`${id}-label`}>
        {label}
      </span>
      <div
        className="portal-build-quote-yesno-options"
        role="radiogroup"
        aria-labelledby={`${id}-label`}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
      >
        <label
          className={cn("portal-build-quote-yesno-option", value === true && "is-selected")}
        >
          <input
            type="radio"
            name={id}
            className="portal-build-quote-yesno-input"
            checked={value === true}
            onChange={() => {
              onChange(true);
              onBlur();
            }}
          />
          <span className="portal-build-quote-yesno-option-text">Yes</span>
        </label>
        <label
          className={cn("portal-build-quote-yesno-option", value === false && "is-selected")}
        >
          <input
            type="radio"
            name={id}
            className="portal-build-quote-yesno-input"
            checked={value === false}
            onChange={() => {
              onChange(false);
              onBlur();
            }}
          />
          <span className="portal-build-quote-yesno-option-text">No</span>
        </label>
      </div>
      {error ? (
        <p id={`${id}-error`} className="portal-field-error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
