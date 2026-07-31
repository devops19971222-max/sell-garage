"use client";

import Link from "next/link";
import { usePortalToast } from "@/components/portal/portal-toast";
import {
  isValidPortalAuthReturn,
  peekPortalAuthReturn,
  rememberPortalAuthReturn,
  resolvePortalPostAuthPath,
} from "@/lib/portal-auth-return";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

export function PortalLoginForm() {
  const searchParams = useSearchParams();
  const { notify } = usePortalToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [redirectPath, setRedirectPath] = useState("/quotes");

  const fromQuery = searchParams.get("from");

  useEffect(() => {
    rememberPortalAuthReturn(fromQuery);
    setRedirectPath(
      isValidPortalAuthReturn(fromQuery) ? fromQuery : (peekPortalAuthReturn() ?? "/quotes"),
    );
  }, [fromQuery]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);

    const response = await fetch("/api/portal/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      notify({
        type: "error",
        message: body.error ?? "Login failed. Check your email and password.",
      });
      setLoading(false);
      return;
    }

    notify({ type: "success", message: "Signed in successfully." });
    window.location.assign(resolvePortalPostAuthPath(fromQuery));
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
        <label className="portal-field">
          <span className="portal-label">Password</span>
          <input
            type="password"
            className="portal-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </label>
        <button type="submit" className="portal-btn-primary w-full py-3" disabled={loading}>
          {loading ? "Signing in…" : "Log in"}
        </button>
      </form>

      <p className="portal-auth-recovery-text">
        <Link
          href={`/forgot-password?from=${encodeURIComponent(redirectPath)}`}
          className="portal-inline-link"
        >
          Forgot password?
        </Link>
      </p>

      <p className="portal-auth-footer-text">
        Don&apos;t have an account?{" "}
        <Link
          href={`/register?from=${encodeURIComponent(redirectPath)}`}
          className="portal-inline-link portal-auth-register-link"
        >
          Register
        </Link>
      </p>
    </>
  );
}
