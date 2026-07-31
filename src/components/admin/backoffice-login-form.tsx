"use client";

import { PortalBrandMark } from "@/components/brand/portal-brand-mark";
import { BackofficeAuthShell } from "@/components/admin/backoffice-auth-shell";
import { sanitizeBackofficeRedirectPath } from "@/lib/backoffice-paths";
import { cn } from "@/lib/utils";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

function LockIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" aria-hidden>
      <path
        d="M5.5 9V7a4.5 4.5 0 1 1 9 0v2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <rect
        x="4"
        y="9"
        width="12"
        height="8.5"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle cx="10" cy="13" r="1.25" fill="currentColor" />
    </svg>
  );
}

function EyeIcon({ open }: { open: boolean }) {
  if (open) {
    return (
      <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" aria-hidden>
        <path
          d="M2.5 10s2.75-5 7.5-5 7.5 5 7.5 5-2.75 5-7.5 5-7.5-5-7.5-5Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <circle cx="10" cy="10" r="2.25" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    );
  }

  return (
    <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" aria-hidden>
      <path
        d="M3 3l14 14M7.8 7.9A3.2 3.2 0 0 0 7 10c0 1.66 1.34 3 3 3 .8 0 1.53-.31 2.08-.82M12.2 12.1A3.2 3.2 0 0 0 13 10c0-1.66-1.34-3-3-3-.55 0-1.07.15-1.52.41M2.5 10s2.75-5 7.5-5c1.55 0 2.86.52 3.9 1.28M17.5 10s-1.1 2-2.85 3.45"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="none" aria-hidden>
      <path
        d="M10 2.5 4.5 4.75v5.25c0 3.35 2.35 5.45 5.5 6.75 3.15-1.3 5.5-3.4 5.5-6.75V4.75L10 2.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M7.75 10.25 9.25 11.75 12.5 8.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function BackofficeLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const redirectPath = sanitizeBackofficeRedirectPath(searchParams.get("from"));

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const response = await fetch("/api/backoffice/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });

    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      setError(body.error ?? "Login failed");
      setLoading(false);
      return;
    }

    router.push(redirectPath);
    router.refresh();
  }

  return (
    <BackofficeAuthShell>
      <div className="backoffice-auth-brand">
        <div className="backoffice-auth-brand-glow" aria-hidden />
        <PortalBrandMark size="lg" className="relative z-10" />
      </div>

      <p className="backoffice-auth-kicker">NextSpan</p>
      <h1 className="backoffice-auth-title">Back office sign in</h1>
      <p className="backoffice-auth-description">
        Enter your credentials to access internal tools and operations.
      </p>

      <div className="backoffice-auth-badge">
        <ShieldIcon />
        <span>Internal access only</span>
      </div>

      <div className="backoffice-auth-card accent-top-line">
        <form onSubmit={handleSubmit} className="backoffice-auth-form">
          <label className="backoffice-auth-field">
            <span className="admin-label">Password</span>
            <div className="backoffice-auth-input-wrap">
              <span className="backoffice-auth-input-icon">
                <LockIcon />
              </span>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="admin-input backoffice-auth-input"
                placeholder="Enter back office password"
                autoComplete="current-password"
                aria-invalid={error ? true : undefined}
                required
              />
              <button
                type="button"
                className="backoffice-auth-input-toggle"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                <EyeIcon open={showPassword} />
              </button>
            </div>
          </label>

          {error ? (
            <p className="backoffice-auth-error" role="alert">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className={cn(
              "btn-glow backoffice-auth-submit",
              loading && "backoffice-auth-submit-loading",
            )}
          >
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </div>

      <p className="backoffice-auth-footer">
        Authorized personnel only. All access is monitored and logged.
      </p>
    </BackofficeAuthShell>
  );
}
