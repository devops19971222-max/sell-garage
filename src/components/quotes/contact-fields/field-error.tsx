import type { QuoteContactFieldsVariant } from "@/components/quotes/contact-fields/types";

export function ContactFieldError({
  message,
  id,
  variant,
}: {
  message?: string;
  id?: string;
  variant: QuoteContactFieldsVariant;
}) {
  if (variant === "portal") {
    return (
      <div className="portal-field-error-slot">
        {message ? (
          <p id={id} className="portal-field-error" role="alert">
            {message}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <div className="field-error-slot">
      {message ? (
        <p id={id} className="field-error-message text-red-500" role="alert">
          {message}
        </p>
      ) : null}
    </div>
  );
}
