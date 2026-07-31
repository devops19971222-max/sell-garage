"use client";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import type { FormEvent, ReactNode } from "react";

export function CalculatorErrorAlert({ error }: { error: string | null }) {
  if (!error) return null;

  return (
    <p className="rounded-lg border border-danger/30 bg-danger/5 px-3 py-2 text-sm text-danger">
      {error}
    </p>
  );
}

export function CalculatorSubmitButton({
  loading,
  label,
}: {
  loading: boolean;
  label: string;
}) {
  return (
    <Button type="submit" disabled={loading} className="btn-glow w-full">
      {loading ? (
        <span className="inline-flex items-center gap-2">
          <Spinner size="sm" className="border-white/30 border-t-white" />
          Calculating…
        </span>
      ) : (
        label
      )}
    </Button>
  );
}

export function CalculatorSubmitForm({
  loading,
  error,
  submitLabel,
  onSubmit,
  children,
}: {
  loading: boolean;
  error: string | null;
  submitLabel: string;
  onSubmit: (event: FormEvent) => void | Promise<void>;
  children: ReactNode;
}) {
  return (
    <form
      onSubmit={(event) => {
        void onSubmit(event);
      }}
      className="grid gap-6"
    >
      {children}
      <CalculatorErrorAlert error={error} />
      <CalculatorSubmitButton loading={loading} label={submitLabel} />
    </form>
  );
}
