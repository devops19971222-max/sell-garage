"use client";

import Link from "next/link";
import { usePortalToast } from "@/components/portal/portal-toast";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

type ResetState =
  | { status: "ready" }
  | { status: "loading" }
  | { status: "success" }
  | { status: "error"; message: string };

export function PortalResetPasswordPanel() {
  const searchParams = useSearchParams();
  const { notify } = usePortalToast();
  const token = searchParams.get("token")?.trim() ?? "";
  const [password, setPassword] = useState("");
  const [state, setState] = useState<ResetState>({ status: "ready" });

  useEffect(() => {
    if (!token) {
      setState({
        status: "error",
        message: "This password reset link is missing a token.",
      });
    }
  }, [token]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    if (!token) return;

    setState({ status: "loading" });

    const response = await fetch("/api/portal/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password }),
    });
    const body = await response.json().catch(() => ({}));

    if (!response.ok) {
      setState({
        status: "error",
        message: body.error ?? "We could not reset your password.",
      });
      return;
    }

    notify({ type: "success", message: "Password updated. You can now sign in." });
    setState({ status: "success" });
    setPassword("");
  }

  if (state.status === "error") {
    return (
      <div className="portal-auth-result mt-8">
        <h2 className="portal-auth-result-title">Password reset failed</h2>
        <p className="portal-auth-result-copy">{state.message}</p>
        <p className="portal-auth-footer-text mt-6">
          <Link href="/forgot-password" className="portal-inline-link">
            Request a new reset link
          </Link>
          {" · "}
          <Link href="/login" className="portal-inline-link">
            Log in
          </Link>
        </p>
      </div>
    );
  }

  if (state.status === "success") {
    return (
      <div className="portal-auth-result mt-8">
        <h2 className="portal-auth-result-title">Password updated</h2>
        <p className="portal-auth-result-copy">
          Your password has been reset. You can now sign in with your new password.
        </p>
        <Link href="/login" className="portal-btn-primary mt-6 inline-flex w-full justify-center py-3">
          Continue to log in
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="portal-form mt-8 space-y-4">
      <label className="portal-field">
        <span className="portal-label">New password</span>
        <input
          type="password"
          className="portal-input"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
          minLength={8}
          required
        />
      </label>
      <button
        type="submit"
        className="portal-btn-primary w-full py-3"
        disabled={state.status === "loading" || !token}
      >
        {state.status === "loading" ? "Updating…" : "Reset password"}
      </button>
    </form>
  );
}
