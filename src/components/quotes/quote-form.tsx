"use client";

import { BuildingConfigFields } from "@/components/quotes/building-config-fields";
import { QuoteContactFields } from "@/components/quotes/quote-contact-fields";
import {
  createDefaultBuilding,
  type BuildingFormState,
} from "@/domain/building-form";
import { useQuoteContactForm } from "@/hooks/use-quote-contact-form";
import { buildingLabelForIndex, MAX_BUILDINGS_PER_QUOTE } from "@/lib/building-label";
import { mergeProjectDefaults, writeProjectContext } from "@/lib/project-context";
import { createQuoteSchema } from "@/server/quotes/quote.schema";
import {
  EMPTY_QUOTE_CONTACT_FORM_DATA,
  type QuoteContactFormData,
} from "@/lib/quote-contact-validation";
import { LOGIC_TEST_PREFIX } from "@/lib/backoffice-sections";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { ZodIssue } from "zod";

function issuesToFieldErrors(issues: ZodIssue[]) {
  const errors: Record<string, string> = {};
  for (const issue of issues) {
    const path = issue.path.map(String).join(".");
    if (!errors[path]) {
      errors[path] = issue.message;
    }
  }
  return errors;
}

const DEFAULT_CONTACT: QuoteContactFormData = EMPTY_QUOTE_CONTACT_FORM_DATA;

function createInitialBuildings(): BuildingFormState[] {
  return [createDefaultBuilding()];
}

export function QuoteForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [buildings, setBuildings] = useState<BuildingFormState[]>(createInitialBuildings);

  const {
    contact: project,
    contactRef: projectRef,
    showFieldError,
    updateContactField,
    handleContactFieldBlur,
    handleStateChange,
    handleCustomerStateChange,
    markAllTouched,
    getContactFieldErrors,
    setFieldErrors,
  } = useQuoteContactForm({ defaults: DEFAULT_CONTACT });

  const buildingsRef = useRef(buildings);
  buildingsRef.current = buildings;

  useEffect(() => {
    const defaults = mergeProjectDefaults(createDefaultBuilding());
    setBuildings([createDefaultBuilding(defaults)]);
  }, []);

  useEffect(() => {
    const firstBuilding = buildings[0];
    if (!firstBuilding) return;

    writeProjectContext({
      parkingSpaces: firstBuilding.parkingSpaces,
      productCode: firstBuilding.productCode,
      structureType: firstBuilding.structureType,
      footingType: firstBuilding.footingType,
      spreadFootingDepth: firstBuilding.spreadFootingDepth,
      state: project.state,
      prevailingWage: firstBuilding.prevailingWage,
    });
  }, [buildings, project.state]);

  function updateBuilding(index: number, nextBuilding: BuildingFormState) {
    setBuildings((current) =>
      current.map((building, buildingIndex) => (buildingIndex === index ? nextBuilding : building)),
    );
  }

  function addBuilding() {
    setBuildings((current) => {
      if (current.length >= MAX_BUILDINGS_PER_QUOTE) return current;
      const template = current[current.length - 1] ?? createDefaultBuilding();
      return [...current, createDefaultBuilding(template)];
    });
  }

  function removeBuilding(index: number) {
    setBuildings((current) => {
      if (current.length <= 1) return current;
      return current.filter((_, buildingIndex) => buildingIndex !== index);
    });
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    markAllTouched();

    const payload = {
      ...projectRef.current,
      buildings: buildingsRef.current,
    };

    const contactErrors = getContactFieldErrors();
    const parsed = createQuoteSchema.safeParse(payload);
    if (!parsed.success) {
      setFieldErrors({ ...contactErrors, ...issuesToFieldErrors(parsed.error.issues) });
      setError("Please fix the highlighted fields.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/backoffice/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      if (!response.ok) {
        const responsePayload = await response.json().catch(() => ({}));
        if (responsePayload.details?.fieldErrors) {
          const apiErrors: Record<string, string> = {};
          for (const [key, messages] of Object.entries(responsePayload.details.fieldErrors)) {
            const first = (messages as string[] | undefined)?.[0];
            if (first) apiErrors[key] = first;
          }
          setFieldErrors(apiErrors);
        }
        throw new Error(responsePayload.error ?? "Failed to create quote");
      }

      const quote = await response.json();
      router.push(`${LOGIC_TEST_PREFIX}/quotes/${quote.id}`);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Failed to create quote");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="glass-card relative grid gap-8 overflow-hidden p-6 sm:p-8"
      noValidate
    >
      <div
        className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-[0.05]"
        style={{ backgroundImage: "url(/images/blueprint-texture.png)" }}
        aria-hidden="true"
      />

      <QuoteContactFields
        variant="backoffice"
        contact={project}
        showFieldError={showFieldError}
        updateContactField={updateContactField}
        handleContactFieldBlur={handleContactFieldBlur}
        onStateChange={handleStateChange}
        onCustomerStateChange={handleCustomerStateChange}
      />

      {buildings.map((building, index) => (
        <section
          key={`building-${index}`}
          className="relative grid gap-4 rounded-2xl border border-line bg-surface-raised/40 p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold tracking-wide text-accent-lt uppercase">
                Building {buildingLabelForIndex(index)}
              </h2>
              <p className="mt-1 text-xs text-muted">Carport configuration for this structure.</p>
            </div>
            {buildings.length > 1 ? (
              <button
                type="button"
                onClick={() => removeBuilding(index)}
                className="rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-paper-dk transition hover:border-line-strong hover:text-paper"
              >
                Remove building
              </button>
            ) : null}
          </div>

          <BuildingConfigFields
            building={building}
            onChange={(nextBuilding) => updateBuilding(index, nextBuilding)}
            idPrefix={`building-${index}`}
          />
        </section>
      ))}

      <div className="relative flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={addBuilding}
          disabled={buildings.length >= MAX_BUILDINGS_PER_QUOTE}
          className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface-raised/60 px-4 py-2.5 text-sm font-medium text-paper transition hover:border-line-strong disabled:pointer-events-none disabled:opacity-50"
        >
          <span aria-hidden="true">+</span>
          Add additional building
        </button>
        <p className="text-xs text-muted">
          {buildings.length} of {MAX_BUILDINGS_PER_QUOTE} buildings
        </p>
      </div>

      {error ? (
        <p className="relative rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={loading}
        className="btn-glow relative inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold uppercase tracking-wide disabled:pointer-events-none disabled:opacity-60"
      >
        {loading ? "Calculating…" : "Create quote"}
      </button>
    </form>
  );
}
