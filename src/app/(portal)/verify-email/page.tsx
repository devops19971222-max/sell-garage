import { Suspense } from "react";
import { PortalAuthShell } from "@/components/portal/portal-auth-shell";
import { PortalVerifyEmailPanel } from "@/components/portal/portal-verify-email-panel";

export default function PortalVerifyEmailPage() {
  return (
    <PortalAuthShell>
      <Suspense
        fallback={
          <div className="portal-auth-result portal-auth-result--loading" role="status">
            <div className="portal-auth-result-icon" aria-hidden>
              <span className="portal-auth-result-spinner" />
            </div>
            <h2 className="portal-auth-result-title">Verifying your email</h2>
            <p className="portal-auth-result-copy">
              One moment while we confirm your email address and finish setting up your account.
            </p>
          </div>
        }
      >
        <PortalVerifyEmailPanel />
      </Suspense>
    </PortalAuthShell>
  );
}
