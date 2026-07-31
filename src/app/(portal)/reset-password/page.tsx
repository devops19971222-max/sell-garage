import { Suspense } from "react";
import { PortalAuthShell } from "@/components/portal/portal-auth-shell";
import { PortalResetPasswordPanel } from "@/components/portal/portal-reset-password-panel";

export default function PortalResetPasswordPage() {
  return (
    <PortalAuthShell
      title="Choose a new password"
      description="Enter a new password for your NextSpan account."
    >
      <Suspense fallback={<div className="mt-8 text-sm text-[var(--portal-text-muted)]">Loading…</div>}>
        <PortalResetPasswordPanel />
      </Suspense>
    </PortalAuthShell>
  );
}
