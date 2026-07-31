"use client";

import { PortalConfirmDialog } from "@/components/portal/portal-confirm-dialog";
import { PortalProjectCard } from "@/components/portal/portal-project-card";
import { usePortalToast } from "@/components/portal/portal-toast";
import { portalQuoteStatusLabel } from "@/lib/portal-quote-display";
import type { SerializedPortalProjectListItem } from "@/lib/serialize-portal-project";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

function removeQuoteDescription(quote: SerializedPortalProjectListItem) {
  const statusLabel = portalQuoteStatusLabel(quote.status, quote.depositState).toLowerCase();

  if (quote.status === "SIGNED" && quote.depositState === "checking") {
    return `${quote.reference} is awaiting payment review. Removing it will permanently delete this quote from your workspace.`;
  }

  if (quote.status === "SIGNED") {
    return `${quote.reference} is marked as signed. Removing it will permanently delete this quote from your workspace.`;
  }

  if (quote.status === "ACCEPTED") {
    return `${quote.reference} is marked as accepted. Removing it will permanently delete this quote from your workspace.`;
  }

  if (quote.status === "REJECTED") {
    return `${quote.reference} is marked as ${statusLabel}. Removing it will permanently delete this quote from your workspace.`;
  }

  return `${quote.reference} will be permanently removed from your workspace.`;
}

export function PortalQuotesList({
  quotes: initialQuotes,
}: {
  quotes: SerializedPortalProjectListItem[];
}) {
  const router = useRouter();
  const { notify } = usePortalToast();
  const [quotes, setQuotes] = useState(initialQuotes);
  const [pendingRemove, setPendingRemove] = useState<SerializedPortalProjectListItem | null>(null);
  const [removing, setRemoving] = useState(false);

  useEffect(() => {
    setQuotes(initialQuotes);
  }, [initialQuotes]);

  async function confirmRemove() {
    if (!pendingRemove) return;

    setRemoving(true);

    try {
      const response = await fetch(`/api/portal/quotes/${pendingRemove.id}`, {
        method: "DELETE",
      });
      const payload = (await response.json().catch(() => null)) as
        | { error?: string; reference?: string }
        | null;

      if (!response.ok) {
        throw new Error(payload?.error ?? "Failed to remove quote");
      }

      const removedReference = payload?.reference ?? pendingRemove.reference;
      setQuotes((current) => current.filter((quote) => quote.id !== pendingRemove.id));
      notify({
        type: "success",
        message: `${removedReference} was removed from your workspace.`,
      });
      setPendingRemove(null);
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
      <div className="portal-quotes-list">
        {quotes.map((quote) => (
          <PortalProjectCard
            key={quote.id}
            project={quote}
            onRemove={() => setPendingRemove(quote)}
            removing={removing && pendingRemove?.id === quote.id}
          />
        ))}
      </div>

      <PortalConfirmDialog
        open={pendingRemove !== null}
        title="Remove this quote?"
        description={pendingRemove ? removeQuoteDescription(pendingRemove) : undefined}
        confirmLabel="Remove"
        cancelLabel="Keep quote"
        variant="danger"
        loading={removing}
        onConfirm={confirmRemove}
        onCancel={() => {
          if (!removing) setPendingRemove(null);
        }}
      />
    </>
  );
}
