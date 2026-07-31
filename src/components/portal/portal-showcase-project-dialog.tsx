"use client";

import { Button } from "@/components/ui/button";
import { PortalShowcaseProjectFormFields } from "@/components/portal/portal-showcase-project-form-fields";
import {
  emptyShowcaseProjectForm,
  formFromShowcaseProject,
  uploadShowcaseProjectImage,
  type ShowcaseProjectFormValues,
} from "@/components/portal/portal-showcase-project-form";
import type { PortalShowcaseProjectRow } from "@/components/portal/portal-showcase-project-types";
import { useEffect, useState } from "react";

export type { ShowcaseProjectFormValues } from "@/components/portal/portal-showcase-project-form";

type PortalShowcaseProjectDialogProps = {
  open: boolean;
  project: PortalShowcaseProjectRow | null;
  busy?: boolean;
  onClose: () => void;
  onSubmit: (values: ShowcaseProjectFormValues) => Promise<void>;
};

export function PortalShowcaseProjectDialog({
  open,
  project,
  busy = false,
  onClose,
  onSubmit,
}: PortalShowcaseProjectDialogProps) {
  const [form, setForm] = useState<ShowcaseProjectFormValues>(emptyShowcaseProjectForm());
  const [slugTouched, setSlugTouched] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const isEdit = project !== null;

  useEffect(() => {
    if (!open) return;
    setForm(project ? formFromShowcaseProject(project) : emptyShowcaseProjectForm(0));
    setSlugTouched(Boolean(project));
    setFormError(null);
  }, [open, project]);

  useEffect(() => {
    if (!open) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !busy && !uploading) onClose();
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, busy, uploading, onClose]);

  if (!open) return null;

  async function handleImageUpload(file: File | null) {
    if (!file) return;
    setUploading(true);
    setFormError(null);
    try {
      const imageUrl = await uploadShowcaseProjectImage(file, project?.id);
      setForm((current) => ({ ...current, imageUrl }));
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Could not upload image");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setFormError(null);

    const stats = form.stats
      .map((stat) => ({ label: stat.label.trim(), value: stat.value.trim() }))
      .filter((stat) => stat.label && stat.value);

    try {
      await onSubmit({
        ...form,
        slug: form.slug.trim(),
        title: form.title.trim(),
        location: form.location.trim(),
        productLine: form.productLine.trim(),
        structureType: form.structureType.trim(),
        description: form.description.trim(),
        imageUrl: form.imageUrl.trim(),
        stats,
        sortOrder: Number.isFinite(form.sortOrder) ? form.sortOrder : 0,
      });
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Could not save project");
    }
  }

  const locked = busy || uploading;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close dialog"
        className="absolute inset-0 bg-ink/70 backdrop-blur-sm"
        onClick={() => {
          if (!locked) onClose();
        }}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="showcase-project-dialog-title"
        className="admin-card relative flex max-h-[min(92vh,48rem)] w-full max-w-2xl flex-col shadow-2xl shadow-black/40"
      >
        <div className="border-b border-line/60 px-6 py-4">
          <p className="text-[0.65rem] font-semibold uppercase tracking-[0.08em] text-muted">
            Showcase project
          </p>
          <h2
            id="showcase-project-dialog-title"
            className="mt-1 text-base font-semibold text-paper"
          >
            {isEdit ? "Edit project" : "Add project"}
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
            <PortalShowcaseProjectFormFields
              form={form}
              locked={locked}
              slugTouched={slugTouched}
              onSlugTouched={() => setSlugTouched(true)}
              onChange={setForm}
              onImageUpload={(file) => {
                void handleImageUpload(file);
              }}
            />

            {formError ? (
              <p className="mt-4 text-sm text-[var(--danger)]" role="alert">
                {formError}
              </p>
            ) : null}
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-line/60 px-6 py-4">
            <Button type="button" variant="ghost" disabled={locked} onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={locked}>
              {uploading ? "Uploading…" : busy ? "Saving…" : isEdit ? "Save changes" : "Create project"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
