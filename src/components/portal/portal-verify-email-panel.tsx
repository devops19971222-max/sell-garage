"use client";

import Link from "next/link";
import {
  portalLoginHref,
  portalRegisterHref,
} from "@/lib/portal-auth-return";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

type VerifyState =
  | { status: "loading" }
  | { status: "success"; alreadyVerified: boolean }
  | { status: "error"; message: string };

export function PortalVerifyEmailPanel() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token")?.trim() ?? "";
  const [state, setState] = useState<VerifyState>({ status: "loading" });
  const [loginHref, setLoginHref] = useState("/login");
  const [registerHref, setRegisterHref] = useState("/register");

  useEffect(() => {
    setLoginHref(portalLoginHref());
    setRegisterHref(portalRegisterHref());
  }, []);

  useEffect(() => {
    if (!token) {
      setState({
        status: "error",
        message: "This verification link is missing a token.",
      });
      return;
    }

    let cancelled = false;

    async function verify() {
      const response = await fetch("/api/portal/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const body = await response.json().catch(() => ({}));

      if (cancelled) return;

      if (!response.ok) {
        setState({
          status: "error",
          message: body.error ?? "We could not verify your email address.",
        });
        return;
      }

      setState({
        status: "success",
        alreadyVerified: Boolean(body.alreadyVerified),
      });
    }

    void verify();

    return () => {
      cancelled = true;
    };
  }, [token]);

  if (state.status === "loading") {
    return (
      <div className="portal-auth-result portal-auth-result--loading" role="status" aria-live="polite">
        <div className="portal-auth-result-icon" aria-hidden>
          <span className="portal-auth-result-spinner" />
        </div>
        <h2 className="portal-auth-result-title">Verifying your email</h2>
        <p className="portal-auth-result-copy">
          One moment while we confirm your email address and finish setting up your account.
        </p>
        <div className="portal-auth-result-pulse" aria-hidden>
          <span />
          <span />
          <span />
        </div>
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div className="portal-auth-result portal-auth-result--error">
        <div className="portal-auth-result-icon" aria-hidden>
          <svg viewBox="0 0 24 24" fill="none">
            <path
              d="M12 8v5.25"
              stroke="currentColor"
              strokeWidth="2.25"
              strokeLinecap="round"
            />
            <circle cx="12" cy="16.75" r="1.25" fill="currentColor" />
          </svg>
        </div>
        <h2 className="portal-auth-result-title">Verification failed</h2>
        <p className="portal-auth-result-copy">{state.message}</p>
        <p className="portal-auth-result-hint">
          The link may have expired or already been used. You can sign in if your account is already
          verified, or create a new account to start again.
        </p>
        <div className="portal-auth-result-actions">
          <Link href={loginHref} className="portal-btn-primary w-full justify-center py-3">
            Go to log in
          </Link>
          <Link href={registerHref} className="portal-auth-result-secondary">
            Create an account
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="portal-auth-result portal-auth-result--success">
      <div className="portal-auth-result-icon" aria-hidden>
        <svg viewBox="0 0 24 24" fill="none">
          <path
            d="M7.5 12.2 10.4 15.1 16.5 9"
            stroke="currentColor"
            strokeWidth="2.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <h2 className="portal-auth-result-title">Email verified</h2>
      <p className="portal-auth-result-copy">
        {state.alreadyVerified
          ? "Your email was already verified. You can sign in to continue."
          : "Your email address has been verified. You can now sign in to your account."}
      </p>
      <div className="portal-auth-result-actions">
        <Link href={loginHref} className="portal-btn-primary w-full justify-center py-3">
          Continue to log in
        </Link>
      </div>
    </div>
  );
}
