"use client";

import { PortalLoadingOverlay } from "@/components/portal/portal-loading-overlay";
import { usePortalToast } from "@/components/portal/portal-toast";
import { isContractLockedQuoteStatus } from "@/domain/quote-status";
import type { PortalDepositState } from "@/lib/portal-deposit-state";
import { isPortalSignNowCompleteMessage } from "@/lib/signnow-portal-messages";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type SyntheticEvent } from "react";
import { createPortal } from "react-dom";

type OrderState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "signing"; signingUrl: string }
  | { status: "error"; message: string };

export function PortalOrderButton({
  quoteId,
  initialStatus,
  depositState = "none",
  layout = "default",
}: {
  quoteId: string;
  initialStatus: string;
  depositState?: PortalDepositState;
  layout?: "default" | "bar";
}) {
  const router = useRouter();
  const { notify } = usePortalToast();
  const [state, setState] = useState<OrderState>({ status: "idle" });
  const [mounted, setMounted] = useState(false);
  const finishingRef = useRef(false);
  const alreadySigned = isContractLockedQuoteStatus(initialStatus);
  const isLoading = state.status === "loading";
  const isSigning = state.status === "signing";

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isSigning) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isSigning]);

  const finishSigning = useCallback(async () => {
    if (finishingRef.current) return;
    finishingRef.current = true;

    // Close the SignNow iframe immediately — don't leave signing-complete visible.
    setState({ status: "idle" });

    try {
      // Mark SIGNED before payment — the payment page rejects unsigned quotes.
      const response = await fetch(`/api/portal/quotes/${quoteId}/complete`, {
        method: "POST",
      });
      if (!response.ok) {
        throw new Error("Failed to confirm signed contract");
      }
    } catch {
      // Webhook may still accept; only navigate when the quote is payable.
      notify({
        type: "error",
        message: "Contract signed, but we could not open payment yet. Refresh and try again.",
      });
      router.refresh();
      return;
    }

    router.push(`/quotes/${quoteId}/payment`);
    router.refresh();
  }, [notify, quoteId, router]);

  useEffect(() => {
    if (!isSigning) {
      finishingRef.current = false;
      return;
    }

    function onMessage(event: MessageEvent) {
      if (event.origin !== window.location.origin) return;
      if (!isPortalSignNowCompleteMessage(event.data)) return;
      if (event.data.quoteId !== quoteId) return;

      void finishSigning();
    }

    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [finishSigning, isSigning, quoteId]);

  async function handleOrder() {
    if (alreadySigned || isLoading || isSigning) return;

    setState({ status: "loading" });

    try {
      const response = await fetch(`/api/portal/quotes/${quoteId}/order`, {
        method: "POST",
      });
      const payload = (await response.json().catch(() => null)) as {
        error?: string;
        signingUrl?: string;
      } | null;

      if (!response.ok) {
        throw new Error(payload?.error ?? "Failed to start signing");
      }

      if (!payload?.signingUrl) {
        throw new Error("SignNow did not return a signing link");
      }

      setState({ status: "signing", signingUrl: payload.signingUrl });
      router.refresh();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to start signing";
      if (layout === "bar") {
        notify({ type: "error", message });
      }
      setState({
        status: "error",
        message,
      });
    }
  }

  function closeSigning() {
    // Don't delete if the signer just finished and we're confirming acceptance.
    if (finishingRef.current) return;

    setState({ status: "idle" });
    // Best-effort: remove the unsigned SignNow upload when the user abandons.
    void fetch(`/api/portal/quotes/${quoteId}/cancel-signing`, { method: "POST" }).finally(
      () => {
        router.refresh();
      },
    );
  }

  function handleIframeLoad(event: SyntheticEvent<HTMLIFrameElement>) {
    try {
      const href = event.currentTarget.contentWindow?.location.href;
      if (href && href.includes("/signing-complete")) {
        void finishSigning();
      }
    } catch {
      // Cross-origin SignNow pages throw; ignore until redirect back to our domain.
    }
  }

  const buttonClassName =
    layout === "bar"
      ? "portal-quote-detail-action portal-quote-detail-action-primary"
      : "portal-btn-primary w-full max-w-xl py-3.5 text-base disabled:cursor-not-allowed disabled:opacity-60";

  const signedLabel =
    initialStatus === "ACCEPTED" || depositState === "paid"
      ? "Deposit paid — view payment"
      : depositState === "checking"
        ? "Payment processing"
        : "Pay deposit";

  // Signed / accepted orders: open payment or confirmation page.
  const orderButton =
    alreadySigned ? (
      <Link href={`/quotes/${quoteId}/payment`} className={buttonClassName}>
        {signedLabel}
      </Link>
    ) : (
      <button
        type="button"
        className={buttonClassName}
        onClick={() => void handleOrder()}
        disabled={isLoading || isSigning}
      >
        {isLoading ? "Preparing signature..." : "Order"}
      </button>
    );

  return (
    <>
      {layout === "bar" ? (
        orderButton
      ) : (
        <div className="flex flex-col items-center gap-3 pt-2">
          {orderButton}
          {state.status === "error" ? (
            <p className="max-w-xl text-center text-sm text-red-600" role="alert">
              {state.message}
            </p>
          ) : null}
        </div>
      )}

      {isLoading ? (
        <PortalLoadingOverlay
          title="Preparing signature"
          detail="Filling today's date and opening your contract for ordering"
        />
      ) : null}

      {mounted && isSigning
        ? createPortal(
            <div className="portal-quote-modal-root">
              <button
                type="button"
                aria-label="Close signing dialog"
                className="portal-quote-modal-backdrop"
                onClick={closeSigning}
              />
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="portal-signnow-title"
                className="portal-quote-modal portal-signnow-modal"
              >
                <header className="portal-quote-modal-header portal-signnow-modal-header">
                  <h2 id="portal-signnow-title" className="portal-quote-modal-title">
                    Sign order document
                  </h2>
                  <button
                    type="button"
                    className="portal-btn-ghost px-3 py-1.5 text-sm"
                    onClick={closeSigning}
                  >
                    Close
                  </button>
                </header>
                <iframe
                  title="SignNow signing"
                  src={state.signingUrl}
                  className="portal-signnow-iframe"
                  allow="clipboard-write"
                  onLoad={handleIframeLoad}
                />
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
