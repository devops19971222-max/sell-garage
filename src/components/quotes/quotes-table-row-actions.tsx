"use client";

import type { QuoteListItem } from "@/domain/quote-list";

type QuotesTableRowActionsProps = {
  quote: QuoteListItem;
  isRejected: boolean;
  isBusy: boolean;
  busyId: string | null;
  pendingRejectId: string | null;
  pendingRemoveId: string | null;
  allowReject: boolean;
  allowRemove: boolean;
  onReject: (quote: QuoteListItem) => void;
  onRemove: (quote: QuoteListItem) => void;
};

export function QuotesTableRowActions({
  quote,
  isRejected,
  isBusy,
  busyId,
  pendingRejectId,
  pendingRemoveId,
  allowReject,
  allowRemove,
  onReject,
  onRemove,
}: QuotesTableRowActionsProps) {
  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      {allowReject ? (
        <button
          type="button"
          onClick={() => onReject(quote)}
          disabled={busyId !== null || isRejected}
          className="admin-action-link is-delete disabled:cursor-not-allowed disabled:opacity-40"
          aria-label={`Reject quote ${quote.reference}`}
        >
          {isBusy && pendingRejectId === quote.id
            ? "Rejecting…"
            : isRejected
              ? "Rejected"
              : "Reject"}
        </button>
      ) : null}
      {allowRemove ? (
        <button
          type="button"
          onClick={() => onRemove(quote)}
          disabled={busyId !== null}
          className="admin-action-link is-delete disabled:cursor-not-allowed disabled:opacity-40"
          aria-label={`Remove quote ${quote.reference}`}
        >
          {isBusy && pendingRemoveId === quote.id ? "Removing…" : "Remove"}
        </button>
      ) : null}
    </div>
  );
}
