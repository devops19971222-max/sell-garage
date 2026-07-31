"use client";

import type { PortalProfileFormData } from "@/server/portal/schemas";
import type { PortalUser } from "@/lib/portal-auth";
import type { ReactNode } from "react";

type ProfileFieldKey = keyof PortalProfileFormData;

function ProfileCardIcon({ children }: { children: ReactNode }) {
  return (
    <span className="portal-profile-card-icon" aria-hidden>
      {children}
    </span>
  );
}

function UserIcon() {
  return (
    <ProfileCardIcon>
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
        <path
          d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"
          stroke="currentColor"
          strokeWidth="1.75"
        />
        <path
          d="M6 20a6 6 0 0 1 12 0"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      </svg>
    </ProfileCardIcon>
  );
}

function LockIcon() {
  return (
    <ProfileCardIcon>
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
        <rect
          x="5"
          y="11"
          width="14"
          height="10"
          rx="2"
          stroke="currentColor"
          strokeWidth="1.75"
        />
        <path
          d="M8 11V8a4 4 0 1 1 8 0v3"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      </svg>
    </ProfileCardIcon>
  );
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

type ProfileFieldHandlers = {
  updateField: <K extends ProfileFieldKey>(key: K, value: PortalProfileFormData[K]) => void;
  handleBlur: (key: ProfileFieldKey) => void;
  showFieldError: (key: ProfileFieldKey) => string | undefined;
};

type PortalProfileAccountSectionProps = ProfileFieldHandlers & {
  sectionClassName: string;
  name: string;
  user: PortalUser;
};

export function PortalProfileAccountSection({
  sectionClassName,
  name,
  user,
  updateField,
  handleBlur,
  showFieldError,
}: PortalProfileAccountSectionProps) {
  return (
    <article className={sectionClassName}>
      <div className="portal-profile-settings-card-head">
        <UserIcon />
        <div>
          <h3 className="portal-profile-settings-card-title">Account details</h3>
          <p className="portal-profile-settings-card-desc">
            Update the name shown across your quotes and proposals.
          </p>
        </div>
      </div>
      <div className="portal-form mt-6 space-y-4">
        <label className="portal-field">
          <span className="portal-label">Full name</span>
          <input
            type="text"
            className="portal-input"
            value={name}
            onChange={(event) => updateField("name", event.target.value)}
            onBlur={() => handleBlur("name")}
            autoComplete="name"
            aria-invalid={Boolean(showFieldError("name"))}
            aria-describedby={showFieldError("name") ? "profile-name-error" : undefined}
          />
          <FieldError message={showFieldError("name")} id="profile-name-error" />
        </label>
        <label className="portal-field">
          <span className="portal-label">Email</span>
          <input
            type="email"
            className="portal-input is-readonly"
            value={user.email}
            readOnly
            aria-readonly="true"
          />
          <p className="portal-build-quote-section-hint">
            Contact support if you need to change your email address.
          </p>
        </label>
      </div>
    </article>
  );
}

type PortalProfileSecuritySectionProps = ProfileFieldHandlers & {
  sectionClassName: string;
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

export function PortalProfileSecuritySection({
  sectionClassName,
  currentPassword,
  newPassword,
  confirmPassword,
  updateField,
  handleBlur,
  showFieldError,
}: PortalProfileSecuritySectionProps) {
  return (
    <article className={sectionClassName}>
      <div className="portal-profile-settings-card-head">
        <LockIcon />
        <div>
          <h3 className="portal-profile-settings-card-title">Security</h3>
          <p className="portal-profile-settings-card-desc">
            Choose a strong password you don&apos;t use anywhere else.
          </p>
        </div>
      </div>
      <div className="portal-form mt-6 space-y-4">
        <label className="portal-field">
          <span className="portal-label">Current password</span>
          <input
            type="password"
            className="portal-input"
            value={currentPassword}
            onChange={(event) => updateField("currentPassword", event.target.value)}
            onBlur={() => handleBlur("currentPassword")}
            autoComplete="current-password"
            aria-invalid={Boolean(showFieldError("currentPassword"))}
            aria-describedby={
              showFieldError("currentPassword") ? "profile-current-password-error" : undefined
            }
          />
          <FieldError
            message={showFieldError("currentPassword")}
            id="profile-current-password-error"
          />
        </label>
        <label className="portal-field">
          <span className="portal-label">New password</span>
          <input
            type="password"
            className="portal-input"
            value={newPassword}
            onChange={(event) => updateField("newPassword", event.target.value)}
            onBlur={() => handleBlur("newPassword")}
            autoComplete="new-password"
            aria-invalid={Boolean(showFieldError("newPassword"))}
            aria-describedby={
              showFieldError("newPassword") ? "profile-new-password-error" : undefined
            }
          />
          <FieldError message={showFieldError("newPassword")} id="profile-new-password-error" />
        </label>
        <label className="portal-field">
          <span className="portal-label">Confirm new password</span>
          <input
            type="password"
            className="portal-input"
            value={confirmPassword}
            onChange={(event) => updateField("confirmPassword", event.target.value)}
            onBlur={() => handleBlur("confirmPassword")}
            autoComplete="new-password"
            aria-invalid={Boolean(showFieldError("confirmPassword"))}
            aria-describedby={
              showFieldError("confirmPassword") ? "profile-confirm-password-error" : undefined
            }
          />
          <FieldError
            message={showFieldError("confirmPassword")}
            id="profile-confirm-password-error"
          />
        </label>
      </div>
    </article>
  );
}
