"use client";

import type { QuoteCalculationResult, QuoteInput } from "@/server/pricing/types";
import { useCallback, useState } from "react";

export function useQuoteCalculator() {
  const [result, setResult] = useState<QuoteCalculationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const calculate = useCallback(async (input: QuoteInput) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/backoffice/calculate/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload.error ?? "Failed to calculate quote");
      }

      const data = (await response.json()) as QuoteCalculationResult;
      setResult(data);
      return data;
    } catch (calculateError) {
      const message =
        calculateError instanceof Error ? calculateError.message : "Failed to calculate quote";
      setError(message);
      throw calculateError;
    } finally {
      setLoading(false);
    }
  }, []);

  return { result, loading, error, calculate };
}
