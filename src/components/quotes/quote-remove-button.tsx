"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function QuoteRemoveButton({
  quoteId,
  reference,
}: {
  quoteId: string;
  reference: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleRemove() {
    const confirmed = window.confirm(`Remove quote ${reference}? This cannot be undone.`);
    if (!confirmed) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/backoffice/quotes/${quoteId}`, { method: "DELETE" });
      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload.error ?? "Failed to remove quote");
      }

      router.refresh();
    } catch (removeError) {
      setError(removeError instanceof Error ? removeError.message : "Failed to remove quote");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={handleRemove}
        disabled={loading}
        className="rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-paper-dk transition hover:border-danger/40 hover:bg-danger/10 hover:text-danger disabled:pointer-events-none disabled:opacity-50"
        aria-label={`Remove quote ${reference}`}
      >
        {loading ? "Removing…" : "Remove"}
      </button>
      {error ? (
        <p className="max-w-[10rem] text-right text-xs text-danger" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
