"use client";

import { usePortalToast } from "@/components/portal/portal-toast";
import { rememberPortalAuthReturn } from "@/lib/portal-auth-return";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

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

export function PortalRegisterForm() {
  const searchParams = useSearchParams();
  const { notify } = usePortalToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const fromQuery = searchParams.get("from");

  useEffect(() => {
    rememberPortalAuthReturn(fromQuery);
  }, [fromQuery]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);

    const response = await fetch("/api/portal/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });

    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      notify({
        type: "error",
        message: body.error ?? "Registration failed. Please try again.",
      });
      setLoading(false);
      return;
    }

    setLoading(false);
    setPassword("");
    rememberPortalAuthReturn(fromQuery);
    notify({
      type: "success",
      title: "Registration successful.",
      message:
        "Please verify your email using the link we sent. Didn't get it? Check your Spam or Junk folder.",
      durationMs: 10000,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="portal-form mt-8 space-y-4">
      <label className="portal-field">
        <span className="portal-label">Full name</span>
        <input
          type="text"
          className="portal-input"
          placeholder="Jane Contractor"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="name"
          required
        />
      </label>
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
        <div className="portal-input-wrap">
          <input
            type={showPassword ? "text" : "password"}
            className="portal-input portal-input-with-toggle"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            minLength={8}
            required
          />
          <button
            type="button"
            className="portal-input-toggle"
            onClick={() => setShowPassword((value) => !value)}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            <EyeIcon open={showPassword} />
          </button>
        </div>
      </label>
      <button type="submit" className="portal-btn-primary w-full py-3" disabled={loading}>
        {loading ? "Creating account…" : "Create account"}
      </button>
    </form>
  );
}
