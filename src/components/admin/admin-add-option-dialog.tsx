"use client";

import { Button } from "@/components/ui/button";
import { useEffect, useRef } from "react";

export function AdminAddOptionDialog({
  open,
  fieldLabel,
  value,
  onChange,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  fieldLabel: string;
  value: string;
  onChange: (value: string) => void;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;

    const timer = window.setTimeout(() => inputRef.current?.focus(), 0);

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onCancel();
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onCancel]);

  if (!open) return null;

  const trimmed = value.trim();
  const label = fieldLabel.toLowerCase();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close dialog"
        className="absolute inset-0 bg-ink/70 backdrop-blur-sm"
        onClick={onCancel}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-option-dialog-title"
        className="admin-card relative w-full max-w-md p-6 shadow-2xl shadow-black/40"
      >
        <h2 id="add-option-dialog-title" className="text-base font-normal text-paper">
          Add {fieldLabel.toLowerCase()}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Enter a new value to add to the {label} list.
        </p>
        <label className="mt-4 grid gap-1.5">
          <span className="admin-label">{fieldLabel}</span>
          <input
            ref={inputRef}
            type="text"
            value={value}
            placeholder={`New ${label}`}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                if (trimmed) onConfirm();
              }
            }}
            className="admin-input"
          />
        </label>
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <Button type="button" variant="secondary" size="sm" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="button" variant="primary" size="sm" disabled={!trimmed} onClick={onConfirm}>
            Add value
          </Button>
        </div>
      </div>
    </div>
  );
}
