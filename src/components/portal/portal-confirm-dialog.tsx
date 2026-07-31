"use client";

import { useEffect } from "react";

export function PortalConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "danger",
  loading = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "primary";
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  useEffect(() => {
    if (!open) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onCancel();
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div className="portal-quote-modal-root">
      <button
        type="button"
        aria-label="Close dialog"
        className="portal-quote-modal-backdrop"
        onClick={onCancel}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="portal-confirm-dialog-title"
        className="portal-quote-modal portal-confirm-dialog"
      >
        <header className="portal-quote-modal-header">
          <h2 id="portal-confirm-dialog-title" className="portal-quote-modal-title">
            {title}
          </h2>
        </header>

        {description ? <p className="portal-confirm-dialog-copy">{description}</p> : null}

        <div className="portal-confirm-dialog-actions">
          <button
            type="button"
            className="portal-btn-ghost px-4 py-2"
            disabled={loading}
            onClick={onCancel}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            className={
              variant === "danger" ? "portal-btn-danger px-4 py-2" : "portal-btn-primary px-4 py-2"
            }
            disabled={loading}
            onClick={onConfirm}
          >
            {loading ? "Working…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
