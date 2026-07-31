"use client";

import Link from "next/link";
import { usePortalToast } from "@/components/portal/portal-toast";
import { sanitizePortalRedirectPath } from "@/lib/portal-paths";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

export function PortalForgotPasswordForm() {
  const searchParams = useSearchParams();
  const { notify } = usePortalToast();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const redirectPath = sanitizePortalRedirectPath(searchParams.get("from"));
  const loginPath =
    redirectPath === "/quotes" ? "/login" : `/login?from=${encodeURIComponent(redirectPath)}`;

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);

    const response = await fetch("/api/portal/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    const body = await response.json().catch(() => ({}));

    if (!response.ok) {
      notify({
        type: "error",
        message: body.error ?? "We could not process your request. Please try again.",
      });
      setLoading(false);
      return;
    }

    setLoading(false);
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div className="portal-auth-result mt-8">
        <h2 className="portal-auth-result-title">Check your email</h2>
        <p className="portal-auth-result-copy">
          If an account exists for that email, we sent password reset instructions. The link
          expires in one hour. Didn&apos;t receive the email? Check your Spam or Junk folder.
        </p>
        <Link href={loginPath} className="portal-btn-primary mt-6 inline-flex w-full justify-center py-3">
          Back to log in
        </Link>
      </div>
    );
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="portal-form mt-8 space-y-4">
        <label className="portal-field">
          <span className="portal-label">Email</span>
          <input
            type="email"
            className="portal-input"
            placeholder="you@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </label>
        <button type="submit" className="portal-btn-primary w-full py-3" disabled={loading}>
          {loading ? "Sending…" : "Send reset link"}
        </button>
      </form>

      <p className="portal-auth-footer-text">
        Remember your password?{" "}
        <Link href={loginPath} className="portal-inline-link">
          Log in
        </Link>
      </p>
    </>
  );
}
