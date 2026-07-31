"use client";

import {
  SHOWCASE_PRODUCT_LINE_OPTIONS,
  SHOWCASE_STRUCTURE_TYPE_OPTIONS,
  type ShowcaseProjectStatRow,
} from "@/components/portal/portal-showcase-project-types";
import type { ShowcaseProjectFormValues } from "@/components/portal/portal-showcase-project-form";
import { slugifyShowcaseTitle } from "@/lib/showcase-project-slug";

type PortalShowcaseProjectFormFieldsProps = {
  form: ShowcaseProjectFormValues;
  locked: boolean;
  slugTouched: boolean;
  onSlugTouched: () => void;
  onChange: (next: ShowcaseProjectFormValues) => void;
  onImageUpload: (file: File | null) => void;
};

export function PortalShowcaseProjectFormFields({
  form,
  locked,
  slugTouched,
  onSlugTouched,
  onChange,
  onImageUpload,
}: PortalShowcaseProjectFormFieldsProps) {
  function updateField<K extends keyof ShowcaseProjectFormValues>(
    key: K,
    value: ShowcaseProjectFormValues[K],
  ) {
    onChange({ ...form, [key]: value });
  }

  function updateStat(index: number, key: keyof ShowcaseProjectStatRow, value: string) {
    onChange({
      ...form,
      stats: form.stats.map((stat, i) => (i === index ? { ...stat, [key]: value } : stat)),
    });
  }

  const productLineOptions = [
    ...SHOWCASE_PRODUCT_LINE_OPTIONS,
    ...(SHOWCASE_PRODUCT_LINE_OPTIONS.includes(
      form.productLine as (typeof SHOWCASE_PRODUCT_LINE_OPTIONS)[number],
    )
      ? []
      : [form.productLine]),
  ];

  const structureTypeOptions = [
    ...SHOWCASE_STRUCTURE_TYPE_OPTIONS,
    ...(SHOWCASE_STRUCTURE_TYPE_OPTIONS.includes(
      form.structureType as (typeof SHOWCASE_STRUCTURE_TYPE_OPTIONS)[number],
    )
      ? []
      : [form.structureType]),
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="grid gap-1.5 sm:col-span-2">
        <span className="text-xs font-medium text-muted">Title</span>
        <input
          type="text"
          value={form.title}
          disabled={locked}
          className="admin-input"
          autoFocus
          onChange={(event) => {
            const title = event.target.value;
            onChange({
              ...form,
              title,
              slug: slugTouched ? form.slug : slugifyShowcaseTitle(title),
            });
          }}
        />
      </label>

      <label className="grid gap-1.5">
        <span className="text-xs font-medium text-muted">Slug</span>
        <input
          type="text"
          value={form.slug}
          disabled={locked}
          className="admin-input"
          onChange={(event) => {
            onSlugTouched();
            updateField("slug", event.target.value);
          }}
        />
      </label>

      <label className="grid gap-1.5">
        <span className="text-xs font-medium text-muted">Location</span>
        <input
          type="text"
          value={form.location}
          disabled={locked}
          className="admin-input"
          placeholder="Austin, TX"
          onChange={(event) => updateField("location", event.target.value)}
        />
      </label>

      <label className="grid gap-1.5">
        <span className="text-xs font-medium text-muted">Product line</span>
        <select
          value={form.productLine}
          disabled={locked}
          className="admin-input"
          onChange={(event) => updateField("productLine", event.target.value)}
        >
          {productLineOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>

      <label className="grid gap-1.5">
        <span className="text-xs font-medium text-muted">Structure type</span>
        <select
          value={form.structureType}
          disabled={locked}
          className="admin-input"
          onChange={(event) => updateField("structureType", event.target.value)}
        >
          {structureTypeOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>

      <label className="grid gap-1.5 sm:col-span-2">
        <span className="text-xs font-medium text-muted">Description</span>
        <textarea
          value={form.description}
          disabled={locked}
          rows={4}
          className="admin-input min-h-[6rem] resize-y"
          onChange={(event) => updateField("description", event.target.value)}
        />
      </label>

      <div className="grid gap-1.5 sm:col-span-2">
        <span className="text-xs font-medium text-muted">Image</span>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
          <div className="relative h-28 w-full overflow-hidden rounded-md border border-line/60 bg-ink/40 sm:w-44">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={form.imageUrl || "/images/portal/portal-hero.png"}
              alt=""
              className="h-full w-full object-cover"
            />
          </div>
          <div className="grid min-w-0 flex-1 gap-2">
            <input
              type="text"
              value={form.imageUrl}
              disabled={locked}
              className="admin-input"
              placeholder="/images/portal/... or uploaded URL"
              onChange={(event) => updateField("imageUrl", event.target.value)}
            />
            <label className="inline-flex">
              <span className="sr-only">Upload image</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                disabled={locked}
                className="block w-full text-xs text-muted file:mr-3 file:rounded-md file:border-0 file:bg-[var(--accent)] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-ink"
                onChange={(event) => {
                  onImageUpload(event.target.files?.[0] ?? null);
                  event.target.value = "";
                }}
              />
            </label>
            <p className="text-[0.7rem] text-muted">JPG, PNG, WEBP, or GIF up to 4 MB.</p>
          </div>
        </div>
      </div>

      <div className="grid gap-2 sm:col-span-2">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-medium text-muted">Stats</span>
          <button
            type="button"
            disabled={locked || form.stats.length >= 6}
            className="text-xs font-medium text-[var(--accent)] disabled:opacity-40"
            onClick={() => updateField("stats", [...form.stats, { label: "", value: "" }])}
          >
            Add stat
          </button>
        </div>
        <div className="grid gap-2">
          {form.stats.map((stat, index) => (
            <div key={index} className="grid grid-cols-[1fr_1fr_auto] gap-2">
              <input
                type="text"
                value={stat.label}
                disabled={locked}
                className="admin-input"
                placeholder="Label"
                onChange={(event) => updateStat(index, "label", event.target.value)}
              />
              <input
                type="text"
                value={stat.value}
                disabled={locked}
                className="admin-input"
                placeholder="Value"
                onChange={(event) => updateStat(index, "value", event.target.value)}
              />
              <button
                type="button"
                disabled={locked || form.stats.length <= 1}
                className="rounded-md border border-line/60 px-2 text-xs text-muted disabled:opacity-40"
                onClick={() =>
                  updateField(
                    "stats",
                    form.stats.filter((_, i) => i !== index),
                  )
                }
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      </div>

      <label className="grid gap-1.5">
        <span className="text-xs font-medium text-muted">Sort order</span>
        <input
          type="number"
          min={0}
          max={9999}
          value={form.sortOrder}
          disabled={locked}
          className="admin-input"
          onChange={(event) =>
            updateField("sortOrder", Number.parseInt(event.target.value, 10) || 0)
          }
        />
      </label>

      <div className="flex flex-wrap items-end gap-4 pb-1">
        <label className="inline-flex items-center gap-2 text-sm text-paper-dk">
          <input
            type="checkbox"
            checked={form.published}
            disabled={locked}
            onChange={(event) => updateField("published", event.target.checked)}
          />
          Published
        </label>
        <label className="inline-flex items-center gap-2 text-sm text-paper-dk">
          <input
            type="checkbox"
            checked={form.featured}
            disabled={locked}
            onChange={(event) => updateField("featured", event.target.checked)}
          />
          Featured on home
        </label>
      </div>
    </div>
  );
}
