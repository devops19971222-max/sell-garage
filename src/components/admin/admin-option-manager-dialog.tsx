"use client";

import type { AdminField } from "@/components/admin/admin-field-types";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { isBaseFieldOption } from "@/lib/admin-options";
import { useEffect, useState } from "react";

export function AdminOptionManagerDialog({
  open,
  field,
  options,
  hiddenOptions,
  countUsage,
  loading = false,
  error,
  onClose,
  onRemove,
  onRestore,
  onRename,
}: {
  open: boolean;
  field: AdminField | null;
  options: string[];
  hiddenOptions: string[];
  countUsage: (value: string) => number;
  loading?: boolean;
  error?: string | null;
  onClose: () => void;
  onRemove: (value: string) => { ok: boolean; error?: string };
  onRestore: (value: string) => void;
  onRename: (oldValue: string, newValue: string) => Promise<{ ok: boolean; error?: string; updated?: number }>;
}) {
  const [localError, setLocalError] = useState<string | null>(null);
  const [renamingValue, setRenamingValue] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState("");
  const [pendingRemove, setPendingRemove] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setLocalError(null);
      setRenamingValue(null);
      setRenameDraft("");
      setPendingRemove(null);
    }
  }, [open]);

  if (!open || !field) return null;

  const visibleOptions = options.filter((option) => !hiddenOptions.includes(option));
  const displayError = error ?? localError;

  function optionLabel(option: string) {
    return field?.optionLabels?.[option] ?? option;
  }

  async function confirmRename() {
    if (!renamingValue) return;
    const result = await onRename(renamingValue, renameDraft);
    if (!result.ok) {
      setLocalError(result.error ?? "Failed to rename option");
      return;
    }
    setRenamingValue(null);
    setRenameDraft("");
    setLocalError(null);
  }

  function confirmRemove() {
    if (!pendingRemove) return;
    const result = onRemove(pendingRemove);
    if (!result.ok) {
      setLocalError(result.error ?? "Failed to remove option");
      setPendingRemove(null);
      return;
    }
    setPendingRemove(null);
    setLocalError(null);
  }

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <button
          type="button"
          aria-label="Close dialog"
          className="absolute inset-0 bg-ink/70 backdrop-blur-sm"
          onClick={onClose}
        />
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="option-manager-title"
          className="admin-card relative flex max-h-[min(80vh,640px)] w-full max-w-lg flex-col shadow-2xl shadow-black/40"
        >
          <div className="border-b border-line px-5 py-4">
            <h2 id="option-manager-title" className="text-base font-normal text-paper">
              Manage {field.label} options
            </h2>
            <p className="mt-1 text-sm text-muted">
              Remove unused values from the dropdown, or rename a value across all rows.
            </p>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
            {displayError ? (
              <p className="mb-3 rounded-lg border border-danger/30 bg-danger/5 px-3 py-2 text-sm text-danger">
                {displayError}
              </p>
            ) : null}

            {visibleOptions.length === 0 ? (
              <p className="text-sm text-muted">No options available.</p>
            ) : (
              <ul className="grid gap-2">
                {visibleOptions.map((option) => {
                  const usage = countUsage(option);
                  const isRenaming = renamingValue === option;

                  return (
                    <li
                      key={option}
                      className="rounded-xl border border-line bg-surface/40 px-3 py-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="font-medium text-paper">{optionLabel(option)}</p>
                          <p className="mt-0.5 text-xs text-muted">
                            {usage === 0
                              ? "Not used by any rows"
                              : `Used by ${usage} row${usage === 1 ? "" : "s"}`}
                            {isBaseFieldOption(field, option) ? " · Default option" : ""}
                          </p>
                        </div>
                        {!isRenaming ? (
                          <div className="flex shrink-0 gap-2">
                            <button
                              type="button"
                              className="text-xs font-normal text-accent-lt hover:underline disabled:cursor-not-allowed disabled:opacity-40"
                              disabled={loading}
                              onClick={() => {
                                setLocalError(null);
                                setRenamingValue(option);
                                setRenameDraft(option);
                              }}
                            >
                              Rename
                            </button>
                            <button
                              type="button"
                              className="text-xs font-normal text-danger hover:underline disabled:cursor-not-allowed disabled:opacity-40"
                              disabled={loading || usage > 0}
                              title={
                                usage > 0
                                  ? "Update or rename rows using this value before removing it"
                                  : "Remove from dropdown"
                              }
                              onClick={() => {
                                setLocalError(null);
                                setPendingRemove(option);
                              }}
                            >
                              Remove
                            </button>
                          </div>
                        ) : null}
                      </div>

                      {isRenaming ? (
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <input
                            type="text"
                            autoFocus
                            value={renameDraft}
                            onChange={(event) => setRenameDraft(event.target.value)}
                            onKeyDown={(event) => {
                              if (event.key === "Enter") {
                                event.preventDefault();
                                void confirmRename();
                              }
                              if (event.key === "Escape") {
                                setRenamingValue(null);
                                setRenameDraft("");
                              }
                            }}
                            className="admin-input min-w-[160px] flex-1"
                          />
                          <button
                            type="button"
                            className="text-xs font-normal text-accent-lt hover:underline disabled:opacity-40"
                            disabled={loading || !renameDraft.trim()}
                            onClick={() => void confirmRename()}
                          >
                            {loading ? "Saving…" : "Save rename"}
                          </button>
                          <button
                            type="button"
                            className="text-xs text-paper-dk hover:underline"
                            disabled={loading}
                            onClick={() => {
                              setRenamingValue(null);
                              setRenameDraft("");
                            }}
                          >
                            Cancel
                          </button>
                        </div>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            )}

            {hiddenOptions.length > 0 ? (
              <div className="mt-5 border-t border-line pt-4">
                <p className="text-xs font-normal uppercase tracking-wide text-muted">
                  Hidden options
                </p>
                <ul className="mt-2 grid gap-2">
                  {hiddenOptions.map((option) => (
                    <li
                      key={option}
                      className="flex items-center justify-between gap-3 rounded-xl border border-line/60 px-3 py-2"
                    >
                      <span className="text-sm text-paper-dk">{optionLabel(option)}</span>
                      <button
                        type="button"
                        className="text-xs font-normal text-accent-lt hover:underline"
                        disabled={loading}
                        onClick={() => {
                          setLocalError(null);
                          onRestore(option);
                        }}
                      >
                        Restore
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>

          <div className="border-t border-line px-5 py-4">
            <button
              type="button"
              className="text-sm font-medium text-paper-dk hover:text-paper"
              disabled={loading}
              onClick={onClose}
            >
              Close
            </button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={pendingRemove !== null}
        title="Remove this option?"
        description={`"${pendingRemove ?? ""}" will be removed from the dropdown. You can restore it later if no rows use it.`}
        confirmLabel="Remove"
        variant="danger"
        loading={loading}
        onConfirm={confirmRemove}
        onCancel={() => setPendingRemove(null)}
      />
    </>
  );
}
