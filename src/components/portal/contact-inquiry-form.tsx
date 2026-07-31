"use client";

import { usePortalToast } from "@/components/portal/portal-toast";
import { PORTAL_CONTACT_INQUIRY_SUBJECTS } from "@/constants/portal-contact";
import type { PortalUser } from "@/lib/portal-auth";
import {
  contactInquirySchema,
  type ContactInquiryFormValues,
} from "@/lib/portal-contact-inquiry-schema";
import { formatUsPhoneInput } from "@/lib/format-us-contact";
import { useState } from "react";

type ContactInquiryFieldKey = keyof ContactInquiryFormValues;

const EMPTY_FORM: ContactInquiryFormValues = {
  name: "",
  company: "",
  email: "",
  phone: "",
  subject: "",
  message: "",
};

function createInitialForm(user: PortalUser | null): ContactInquiryFormValues {
  return {
    ...EMPTY_FORM,
    name: user?.name ?? "",
    email: user?.email ?? "",
  };
}

function FieldError({ message, id }: { message?: string; id?: string }) {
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

type ContactInquiryFormProps = {
  user: PortalUser | null;
};

export function ContactInquiryForm({ user }: ContactInquiryFormProps) {
  const { notify } = usePortalToast();
  const hasLockedIdentity = Boolean(user);
  const [form, setForm] = useState<ContactInquiryFormValues>(() => createInitialForm(user));
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<ContactInquiryFieldKey, string>>>(
    {},
  );
  const [touched, setTouched] = useState<Partial<Record<ContactInquiryFieldKey, boolean>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  function updateField<K extends ContactInquiryFieldKey>(
    key: K,
    value: ContactInquiryFormValues[K],
  ) {
    setForm((current) => {
      const next = { ...current, [key]: value };
      if (touched[key]) {
        const fieldResult = contactInquirySchema.shape[key].safeParse(value);
        setFieldErrors((errors) => ({
          ...errors,
          [key]: fieldResult.success ? undefined : fieldResult.error.issues[0]?.message,
        }));
      }
      return next;
    });
  }

  function handleBlur(key: ContactInquiryFieldKey) {
    setTouched((current) => ({ ...current, [key]: true }));
    const fieldResult = contactInquirySchema.shape[key].safeParse(form[key]);
    setFieldErrors((current) => ({
      ...current,
      [key]: fieldResult.success ? undefined : fieldResult.error.issues[0]?.message,
    }));
  }

  function showFieldError(key: ContactInquiryFieldKey) {
    return touched[key] ? fieldErrors[key] : undefined;
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSubmitError(null);

    const result = contactInquirySchema.safeParse(form);
    if (!result.success) {
      const errors: Partial<Record<ContactInquiryFieldKey, string>> = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0];
        if (typeof key === "string" && !errors[key as ContactInquiryFieldKey]) {
          errors[key as ContactInquiryFieldKey] = issue.message;
        }
      }
      setFieldErrors(errors);
      setTouched({
        name: true,
        company: true,
        email: true,
        phone: true,
        subject: true,
        message: true,
      });
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/portal/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(result.data),
      });
      const body = (await response.json().catch(() => ({}))) as {
        error?: string;
        threadId?: string;
      };

      if (!response.ok) {
        setSubmitError(body.error ?? "Unable to send your inquiry. Please try again.");
        return;
      }

      if (user && body.threadId) {
        window.location.assign(
          `/profile?tab=messages&thread=${encodeURIComponent(body.threadId)}`,
        );
        return;
      }

      notify({
        type: "success",
        message: "Inquiry sent. Our team will be in touch soon.",
      });
      setForm(createInitialForm(user));
      setFieldErrors({});
      setTouched({});
    } catch {
      setSubmitError("Unable to send your inquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="portal-contact-form-card">
      <h2 className="portal-contact-form-title">Send an Inquiry</h2>

      <form onSubmit={handleSubmit} className="portal-contact-form" noValidate>
        <label className="portal-field" htmlFor="contact-name">
          <span className="portal-contact-label">Full Name</span>
          <input
            id="contact-name"
            type="text"
            className={hasLockedIdentity ? "portal-contact-input is-readonly" : "portal-contact-input"}
            value={form.name}
            onChange={(e) => updateField("name", e.target.value)}
            onBlur={() => handleBlur("name")}
            placeholder="John Doe"
            autoComplete="name"
            readOnly={hasLockedIdentity}
            aria-invalid={Boolean(showFieldError("name"))}
            aria-describedby={showFieldError("name") ? "contact-name-error" : undefined}
          />
          <FieldError message={showFieldError("name")} id="contact-name-error" />
        </label>

        <label className="portal-field" htmlFor="contact-company">
          <span className="portal-contact-label">Company</span>
          <input
            id="contact-company"
            type="text"
            className="portal-contact-input"
            value={form.company}
            onChange={(e) => updateField("company", e.target.value)}
            onBlur={() => handleBlur("company")}
            placeholder="Global Energy Corp"
            autoComplete="organization"
          />
          <FieldError message={showFieldError("company")} />
        </label>

        <label className="portal-field" htmlFor="contact-email">
          <span className="portal-contact-label">Email Address</span>
          <input
            id="contact-email"
            type="email"
            className={hasLockedIdentity ? "portal-contact-input is-readonly" : "portal-contact-input"}
            value={form.email}
            onChange={(e) => updateField("email", e.target.value.trim())}
            onBlur={() => handleBlur("email")}
            placeholder="john@example.com"
            autoComplete="email"
            readOnly={hasLockedIdentity}
            aria-invalid={Boolean(showFieldError("email"))}
            aria-describedby={showFieldError("email") ? "contact-email-error" : undefined}
          />
          <FieldError message={showFieldError("email")} id="contact-email-error" />
        </label>

        <label className="portal-field" htmlFor="contact-phone">
          <span className="portal-contact-label">Phone Number</span>
          <input
            id="contact-phone"
            type="tel"
            className="portal-contact-input"
            value={form.phone}
            onChange={(e) => updateField("phone", formatUsPhoneInput(e.target.value))}
            onBlur={() => handleBlur("phone")}
            placeholder="+1 (555) 000-0000"
            autoComplete="tel"
          />
          <FieldError message={showFieldError("phone")} />
        </label>

        <label className="portal-field portal-contact-field-span-2" htmlFor="contact-subject">
          <span className="portal-contact-label">Inquiry Subject</span>
          <select
            id="contact-subject"
            className="portal-contact-input portal-contact-select"
            value={form.subject}
            onChange={(e) =>
              updateField("subject", e.target.value as ContactInquiryFormValues["subject"])
            }
            onBlur={() => handleBlur("subject")}
            aria-invalid={Boolean(showFieldError("subject"))}
            aria-describedby={showFieldError("subject") ? "contact-subject-error" : undefined}
          >
            <option value="">Select a topic</option>
            {PORTAL_CONTACT_INQUIRY_SUBJECTS.map((subject) => (
              <option key={subject} value={subject}>
                {subject}
              </option>
            ))}
          </select>
          <FieldError message={showFieldError("subject")} id="contact-subject-error" />
        </label>

        <label className="portal-field portal-contact-field-span-2" htmlFor="contact-message">
          <span className="portal-contact-label">Message</span>
          <textarea
            id="contact-message"
            className="portal-contact-input min-h-[9rem] resize-y"
            value={form.message}
            onChange={(e) => updateField("message", e.target.value)}
            onBlur={() => handleBlur("message")}
            placeholder="Please provide details about your equipment, project scope, or timeline..."
            aria-invalid={Boolean(showFieldError("message"))}
            aria-describedby={showFieldError("message") ? "contact-message-error" : undefined}
          />
          <FieldError message={showFieldError("message")} id="contact-message-error" />
        </label>

        {submitError ? (
          <p className="portal-form-error portal-contact-field-span-2" role="alert">
            {submitError}
          </p>
        ) : null}

        <button
          type="submit"
          className="portal-contact-submit-btn portal-contact-field-span-2"
          disabled={submitting}
        >
          {submitting ? "Sending…" : "Submit Inquiry"}
        </button>
      </form>
    </div>
  );
}
