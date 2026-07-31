import { Suspense } from "react";
import { PortalAuthShell } from "@/components/portal/portal-auth-shell";
import { PortalRegisterBenefits } from "@/components/portal/portal-register-benefits";
import { PortalRegisterForm } from "@/components/portal/portal-register-form";
import { PortalRegisterLoginCta } from "@/components/portal/portal-register-login-cta";

export default function PortalRegisterPage() {
  return (
    <PortalAuthShell
      title="Create your account"
      description="Quote, order, and manage carport quotes in one place."
      aside={<PortalRegisterBenefits />}
      panelHeader={
        <Suspense fallback={null}>
          <PortalRegisterLoginCta />
        </Suspense>
      }
    >
      <Suspense fallback={<div className="mt-8 text-sm text-[var(--portal-text-muted)]">Loading…</div>}>
        <PortalRegisterForm />
      </Suspense>
    </PortalAuthShell>
  );
}
