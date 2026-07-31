"use client";

import { useState } from "react";

export function useCalculatorRequest<TResult>() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TResult | null>(null);

  async function submit(url: string, body: unknown) {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const responseBody = await response.json().catch(() => ({}));
        throw new Error(responseBody.error ?? "Calculation failed");
      }

      setResult((await response.json()) as TResult);
    } catch (calcError) {
      setError(calcError instanceof Error ? calcError.message : "Calculation failed");
      setResult(null);
    } finally {
      setLoading(false);
    }
  }

  return { loading, error, result, submit };
}
