import { Suspense } from "react";
import { PortalAuthShell } from "@/components/portal/portal-auth-shell";
import { PortalForgotPasswordForm } from "@/components/portal/portal-forgot-password-form";

export default function PortalForgotPasswordPage() {
  return (
    <PortalAuthShell
      title="Reset your password"
      description="Enter the email address for your account and we'll send you a reset link."
    >
      <Suspense fallback={<div className="mt-8 text-sm text-[var(--portal-text-muted)]">Loading…</div>}>
        <PortalForgotPasswordForm />
      </Suspense>
    </PortalAuthShell>
  );
}
