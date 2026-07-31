"use client";

import { PORTAL_SIGNNOW_COMPLETE_MESSAGE } from "@/lib/signnow-portal-messages";
import { useParams } from "next/navigation";
import { useLayoutEffect } from "react";

/**
 * Blank redirect target for SignNow. Loaded only inside the signing iframe;
 * notifies the parent immediately so it can close the modal and open payment.
 */
export default function QuoteSigningCompletePage() {
  const params = useParams();
  const quoteId = typeof params.id === "string" ? params.id : "";

  useLayoutEffect(() => {
    if (!quoteId) return;

    if (window.parent !== window) {
      window.parent.postMessage(
        { type: PORTAL_SIGNNOW_COMPLETE_MESSAGE, quoteId },
        window.location.origin,
      );
      return;
    }

    // Opened top-level (e.g. bookmark) — complete signing then go to payment.
    void (async () => {
      try {
        await fetch(`/api/portal/quotes/${quoteId}/complete`, { method: "POST" });
      } catch {
        // Best-effort; webhook may still update status later.
      }
      window.location.replace(`/quotes/${quoteId}/payment`);
    })();
  }, [quoteId]);

  return <div aria-hidden="true" className="min-h-screen bg-white" />;
}
