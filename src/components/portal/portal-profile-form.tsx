"use client";

import {
  PortalProfileAccountSection,
  PortalProfileSecuritySection,
} from "@/components/portal/portal-profile-form-sections";
import { usePortalToast } from "@/components/portal/portal-toast";
import type { PortalUser } from "@/lib/portal-auth";
import {
  createPortalProfileFormSchema,
  type PortalProfileFormData,
} from "@/server/portal/schemas";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { z } from "zod";

type PortalProfileFormProps = {
  user: PortalUser;
  variant?: "card" | "flat";
};

type ProfileFieldKey = keyof PortalProfileFormData;

function parseFieldErrors(
  result: z.SafeParseReturnType<PortalProfileFormData, PortalProfileFormData>,
): Partial<Record<ProfileFieldKey, string>> {
  if (result.success) return {};

  const errors: Partial<Record<ProfileFieldKey, string>> = {};
  for (const issue of result.error.issues) {
    const key = issue.path[0];
    if (typeof key === "string" && !errors[key as ProfileFieldKey]) {
      errors[key as ProfileFieldKey] = issue.message;
    }
  }
  return errors;
}

export function PortalProfileForm({ user, variant = "card" }: PortalProfileFormProps) {
  const { notify } = usePortalToast();
  const router = useRouter();
  const profileFormSchema = createPortalProfileFormSchema(user.name);

  const [name, setName] = useState(user.name);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [fieldErrors, setFieldErrors] = useState<Partial<Record<ProfileFieldKey, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<ProfileFieldKey, boolean>>>({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [formError, setFormError] = useState<string | undefined>();

  function getFormData(): PortalProfileFormData {
    return {
      name,
      currentPassword,
      newPassword,
      confirmPassword,
    };
  }

  function validateForm(data: PortalProfileFormData) {
    return parseFieldErrors(profileFormSchema.safeParse(data));
  }

  function showFieldError(key: ProfileFieldKey) {
    if (!touched[key] && !submitAttempted) return undefined;
    return fieldErrors[key];
  }

  function revalidate(data: PortalProfileFormData) {
    setFieldErrors(validateForm(data));
    setFormError(undefined);
  }

  function updateField<K extends ProfileFieldKey>(key: K, value: PortalProfileFormData[K]) {
    const nextData = { ...getFormData(), [key]: value };

    if (key === "name") setName(value);
    if (key === "currentPassword") setCurrentPassword(value);
    if (key === "newPassword") setNewPassword(value);
    if (key === "confirmPassword") setConfirmPassword(value);

    if (touched[key] || submitAttempted) {
      revalidate(nextData);
    }
  }

  function handleBlur(key: ProfileFieldKey) {
    setTouched((current) => ({ ...current, [key]: true }));
    revalidate(getFormData());
  }

  async function handleProfileSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSubmitAttempted(true);

    const formData = getFormData();
    const errors = validateForm(formData);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    const trimmedName = formData.name.trim();
    const nameChanged = trimmedName !== user.name;
    const passwordChangeRequested = Boolean(
      formData.currentPassword || formData.newPassword || formData.confirmPassword,
    );

    const body: { name?: string; currentPassword?: string; newPassword?: string } = {};
    if (nameChanged) body.name = trimmedName;
    if (passwordChangeRequested) {
      body.currentPassword = formData.currentPassword;
      body.newPassword = formData.newPassword;
    }

    setIsSubmitting(true);
    setFormError(undefined);

    const response = await fetch("/api/portal/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const responseBody = await response.json().catch(() => ({}));
      const message =
        responseBody.error ?? "Could not update your profile. Please try again.";

      if (message === "Current password is incorrect") {
        setFieldErrors({ currentPassword: message });
        setTouched((current) => ({ ...current, currentPassword: true }));
      } else {
        setFormError(message);
      }

      setIsSubmitting(false);
      return;
    }

    notify({ type: "success", message: "Profile updated." });
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setFieldErrors({});
    setTouched({});
    setSubmitAttempted(false);
    setIsSubmitting(false);
    router.refresh();
  }

  const isFlat = variant === "flat";
  const sectionClassName = isFlat
    ? "portal-profile-form-section"
    : "portal-profile-settings-card";
  const gridClassName = isFlat
    ? "portal-profile-form-stack"
    : "portal-profile-settings-grid";

  return (
    <form onSubmit={handleProfileSubmit} className="portal-profile-form" noValidate>
      <div className={gridClassName}>
        <PortalProfileAccountSection
          sectionClassName={sectionClassName}
          name={name}
          user={user}
          updateField={updateField}
          handleBlur={handleBlur}
          showFieldError={showFieldError}
        />
        <PortalProfileSecuritySection
          sectionClassName={sectionClassName}
          currentPassword={currentPassword}
          newPassword={newPassword}
          confirmPassword={confirmPassword}
          updateField={updateField}
          handleBlur={handleBlur}
          showFieldError={showFieldError}
        />
      </div>

      {formError ? (
        <p className="portal-form-error mt-4" role="alert">
          {formError}
        </p>
      ) : null}

      <div className="portal-profile-form-actions">
        <button
          type="submit"
          className="portal-btn-primary px-6 py-2.5"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Updating…" : "Update profile"}
        </button>
      </div>
    </form>
  );
}
