"use client";

import { PortalConfirmDialog } from "@/components/portal/portal-confirm-dialog";
import { usePortalToast } from "@/components/portal/portal-toast";
import { portalQuoteStatusLabel } from "@/lib/portal-quote-display";
import type { QuoteStatus } from "@/domain/quote-status";
import { useRouter } from "next/navigation";
import { useState } from "react";

function removeQuoteDescription(reference: string, status: QuoteStatus) {
  const statusLabel = portalQuoteStatusLabel(status).toLowerCase();

  if (status === "SIGNED") {
    return `${reference} is marked as signed. Removing it will permanently delete this quote from your workspace.`;
  }

  if (status === "ACCEPTED") {
    return `${reference} is marked as accepted. Removing it will permanently delete this quote from your workspace.`;
  }

  if (status === "REJECTED") {
    return `${reference} is marked as ${statusLabel}. Removing it will permanently delete this quote from your workspace.`;
  }

  return `${reference} will be permanently removed from your workspace.`;
}

export function PortalQuoteRemoveButton({
  quoteId,
  reference,
  status,
  layout = "default",
}: {
  quoteId: string;
  reference: string;
  status: QuoteStatus;
  layout?: "default" | "bar";
}) {
  const router = useRouter();
  const { notify } = usePortalToast();
  const [open, setOpen] = useState(false);
  const [removing, setRemoving] = useState(false);

  async function confirmRemove() {
    setRemoving(true);

    try {
      const response = await fetch(`/api/portal/quotes/${quoteId}`, {
        method: "DELETE",
      });
      const payload = (await response.json().catch(() => null)) as
        | { error?: string; reference?: string }
        | null;

      if (!response.ok) {
        throw new Error(payload?.error ?? "Failed to remove quote");
      }

      const removedReference = payload?.reference ?? reference;
      notify({
        type: "success",
        message: `${removedReference} was removed from your workspace.`,
      });
      setOpen(false);
      router.push("/quotes");
      router.refresh();
    } catch (error) {
      notify({
        type: "error",
        message: error instanceof Error ? error.message : "Failed to remove quote",
      });
    } finally {
      setRemoving(false);
    }
  }

  return (
    <>
      <button
        type="button"
        className={
          layout === "bar"
            ? "portal-quote-detail-action portal-quote-detail-action-remove"
            : "portal-btn-ghost px-4 py-2 text-[var(--portal-danger,#b42318)] hover:bg-[rgba(180,35,24,0.08)]"
        }
        onClick={() => setOpen(true)}
        disabled={removing}
      >
        Remove quote
      </button>

      <PortalConfirmDialog
        open={open}
        title="Remove this quote?"
        description={removeQuoteDescription(reference, status)}
        confirmLabel="Remove"
        cancelLabel="Keep quote"
        variant="danger"
        loading={removing}
        onConfirm={confirmRemove}
        onCancel={() => {
          if (!removing) setOpen(false);
        }}
      />
    </>
  );
}
