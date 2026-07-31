import { Suspense } from "react";
import { PortalAuthShell } from "@/components/portal/portal-auth-shell";
import { PortalLoginForm } from "@/components/portal/portal-login-form";
import { getPortalUser } from "@/lib/portal-auth";
import { sanitizePortalRedirectPath } from "@/lib/portal-paths";
import { redirect } from "next/navigation";

export default async function PortalLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; blocked?: string; verify?: string }>;
}) {
  const user = await getPortalUser();
  if (user) {
    const { from } = await searchParams;
    redirect(sanitizePortalRedirectPath(from));
  }

  const { blocked, verify } = await searchParams;
  const blockedMessage =
    blocked === "1"
      ? "Your account has been blocked. Contact support if you need access."
      : undefined;
  const verifyMessage =
    verify === "1"
      ? "Please verify your email before signing in. Check your inbox for the verification link."
      : undefined;
  const alertMessage = blockedMessage ?? verifyMessage;

  return (
    <PortalAuthShell
      title="Welcome back"
      description="Sign in to manage your carport quotes, orders, and project details."
    >
      {alertMessage ? (
        <p className="admin-alert admin-alert-danger mt-6" role="alert">
          {alertMessage}
        </p>
      ) : null}
      <Suspense fallback={<div className="mt-8 text-sm text-[var(--portal-text-muted)]">Loading…</div>}>
        <PortalLoginForm />
      </Suspense>
    </PortalAuthShell>
  );
}
