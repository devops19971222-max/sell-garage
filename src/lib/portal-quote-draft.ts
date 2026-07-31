import { createDefaultBuilding, type BuildingFormState } from "@/domain/building-form";
import { MAX_BUILDINGS_PER_QUOTE } from "@/lib/building-label";
import type { PortalQuoteFormData } from "@/lib/quote-contact-validation";

export type PortalQuoteDraft = {
  productSlug: string;
  buildings: BuildingFormState[];
  contact?: Partial<PortalQuoteFormData>;
  updatedAt: string;
};

const STORAGE_KEY_PREFIX = "carport-portal-quote-draft:";

function storageKey(productSlug: string) {
  return `${STORAGE_KEY_PREFIX}${productSlug}`;
}

function readRawDraft(productSlug: string): PortalQuoteDraft | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const raw = localStorage.getItem(storageKey(productSlug));
    if (!raw) {
      return null;
    }

    const parsed = JSON.parse(raw) as PortalQuoteDraft;
    if (parsed.productSlug !== productSlug) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

function sanitizeBuildings(
  buildings: unknown,
  defaults: Partial<BuildingFormState>,
): BuildingFormState[] | null {
  if (!Array.isArray(buildings) || buildings.length === 0) {
    return null;
  }

  const sanitized = buildings
    .slice(0, MAX_BUILDINGS_PER_QUOTE)
    .map((building) =>
      createDefaultBuilding({ ...defaults, ...(building as Partial<BuildingFormState>) }),
    );

  return sanitized.length > 0 ? sanitized : null;
}

export function readPortalQuoteDraft(
  productSlug: string,
  buildingDefaults: Partial<BuildingFormState>,
): PortalQuoteDraft | null {
  const parsed = readRawDraft(productSlug);
  if (!parsed) {
    return null;
  }

  const buildings = sanitizeBuildings(parsed.buildings, buildingDefaults);
  if (!buildings) {
    return null;
  }

  return {
    productSlug,
    buildings,
    contact: parsed.contact,
    updatedAt: parsed.updatedAt,
  };
}

export function writePortalQuoteDraftBuildings(
  productSlug: string,
  buildings: BuildingFormState[],
) {
  if (typeof window === "undefined") {
    return;
  }

  try {
    const existing = readRawDraft(productSlug);
    const next: PortalQuoteDraft = {
      productSlug,
      buildings,
      contact: existing?.contact,
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem(storageKey(productSlug), JSON.stringify(next));
  } catch {
    // Ignore quota or serialization errors.
  }
}

export function writePortalQuoteDraftContact(
  productSlug: string,
  contact: Partial<PortalQuoteFormData>,
) {
  if (typeof window === "undefined") {
    return;
  }

  try {
    const existing = readRawDraft(productSlug);
    if (!existing?.buildings?.length) {
      return;
    }

    const next: PortalQuoteDraft = {
      ...existing,
      contact: { ...existing.contact, ...contact },
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem(storageKey(productSlug), JSON.stringify(next));
  } catch {
    // Ignore quota or serialization errors.
  }
}

/** @deprecated Prefer writePortalQuoteDraftBuildings or writePortalQuoteDraftContact */
export function writePortalQuoteDraft(draft: Omit<PortalQuoteDraft, "updatedAt">) {
  writePortalQuoteDraftBuildings(draft.productSlug, draft.buildings);
  if (draft.contact) {
    writePortalQuoteDraftContact(draft.productSlug, draft.contact);
  }
}

export function clearPortalQuoteDraft(productSlug: string) {
  if (typeof window === "undefined") {
    return;
  }

  localStorage.removeItem(storageKey(productSlug));
}
