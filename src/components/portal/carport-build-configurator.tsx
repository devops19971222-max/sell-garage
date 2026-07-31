"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CarportRenderViewer } from "@/components/portal/carport-render-viewer";
import { PortalBuildingConfigFields } from "@/components/portal/portal-building-config-fields";
import { PortalQuoteRequestForm } from "@/components/portal/portal-quote-request-form";
import {
  createDefaultBuilding,
  type BuildingFormState,
} from "@/domain/building-form";
import {
  createPortalBuildingDefaults,
  resolveCarportRender,
} from "@/constants/portal-carport-renders";
import type { PortalProduct } from "@/constants/portal-products";
import type { PortalUser } from "@/lib/portal-auth";
import { buildingLabelForIndex, MAX_BUILDINGS_PER_QUOTE } from "@/lib/building-label";
import { rememberPortalAuthReturn } from "@/lib/portal-auth-return";
import {
  buildPathWithQuoteIntent,
  hasQuoteIntent,
  PORTAL_QUOTE_INTENT_PARAM,
} from "@/lib/portal-paths";
import {
  readPortalQuoteDraft,
  writePortalQuoteDraftBuildings,
} from "@/lib/portal-quote-draft";

type CarportBuildConfiguratorProps = {
  product: PortalProduct;
  user: PortalUser | null;
};

type PortalBuildingModelProps = {
  building: BuildingFormState;
  index: number;
  product: PortalProduct;
  canRemove: boolean;
  onChange: (building: BuildingFormState) => void;
  onRemove: () => void;
};

function PortalBuildingModel({
  building,
  index,
  product,
  canRemove,
  onChange,
  onRemove,
}: PortalBuildingModelProps) {
  const render = useMemo(
    () => resolveCarportRender(building),
    [building],
  );

  return (
    <article
      className="portal-build-building-model"
      aria-labelledby={`portal-building-heading-${index}`}
    >
      <div className="portal-build-building-model__preview">
        <CarportRenderViewer
          productName={product.name}
          structureLabel={building.structureType}
          render={render}
        />
      </div>

      <section className="portal-build-config-card portal-build-building-model__form">
        <header className="portal-build-config-card-header">
          <div className="portal-build-config-card-icon" aria-hidden>
            {buildingLabelForIndex(index)}
          </div>
          <h2 id={`portal-building-heading-${index}`} className="portal-build-config-card-title">
            Building {buildingLabelForIndex(index)}
          </h2>
          <div className="portal-build-config-card-actions">
            <span className="portal-status-badge is-accent">Live</span>
            {canRemove ? (
              <button type="button" className="portal-build-remove-btn" onClick={onRemove}>
                Remove
              </button>
            ) : null}
          </div>
        </header>

        <PortalBuildingConfigFields
          building={building}
          onChange={onChange}
          idPrefix={`portal-${product.slug}-${index}`}
        />
      </section>
    </article>
  );
}

export function CarportBuildConfigurator({ product, user }: CarportBuildConfiguratorProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const quoteIntent = useMemo(() => hasQuoteIntent(searchParams), [searchParams]);
  const portalBuildingDefaults = useMemo(
    () => createPortalBuildingDefaults(product.name, product.structureType),
    [product.name, product.structureType],
  );
  const [buildings, setBuildings] = useState<BuildingFormState[]>(() => [
    createDefaultBuilding(portalBuildingDefaults),
  ]);
  const [draftHydrated, setDraftHydrated] = useState(false);
  const [showQuoteForm, setShowQuoteForm] = useState(() => Boolean(user) && quoteIntent);

  const persistBuildings = useCallback(
    (nextBuildings: BuildingFormState[]) => {
      writePortalQuoteDraftBuildings(product.slug, nextBuildings);
    },
    [product.slug],
  );

  useLayoutEffect(() => {
    const draft = readPortalQuoteDraft(product.slug, portalBuildingDefaults);
    if (draft?.buildings.length) {
      setBuildings(draft.buildings);
    }
    setDraftHydrated(true);
  }, [product.slug, portalBuildingDefaults]);

  useEffect(() => {
    function handlePageHide() {
      persistBuildings(buildings);
    }

    window.addEventListener("pagehide", handlePageHide);
    return () => window.removeEventListener("pagehide", handlePageHide);
  }, [buildings, persistBuildings]);

  useEffect(() => {
    if (!user || !quoteIntent) return;

    setShowQuoteForm(true);

    const params = new URLSearchParams(searchParams.toString());
    params.delete(PORTAL_QUOTE_INTENT_PARAM);
    const nextQuery = params.toString();
    router.replace(nextQuery ? `${pathname}?${nextQuery}` : pathname, { scroll: false });
  }, [user, quoteIntent, searchParams, pathname, router]);

  function updateBuilding(index: number, nextBuilding: BuildingFormState) {
    setBuildings((current) => {
      const next = current.map((building, buildingIndex) =>
        buildingIndex === index ? nextBuilding : building,
      );
      persistBuildings(next);
      return next;
    });
  }

  function addBuilding() {
    setBuildings((current) => {
      if (current.length >= MAX_BUILDINGS_PER_QUOTE) return current;
      const template = current[current.length - 1] ?? createDefaultBuilding(portalBuildingDefaults);
      const next = [...current, createDefaultBuilding({ ...template, ...portalBuildingDefaults })];
      persistBuildings(next);
      return next;
    });
  }

  function removeBuilding(index: number) {
    setBuildings((current) => {
      if (current.length <= 1) return current;
      const next = current.filter((_, buildingIndex) => buildingIndex !== index);
      persistBuildings(next);
      return next;
    });
  }

  function handleGetLiveQuote() {
    persistBuildings(buildings);

    if (!user) {
      const returnPath = buildPathWithQuoteIntent(pathname);
      rememberPortalAuthReturn(returnPath);
      router.push(`/register?from=${encodeURIComponent(returnPath)}`);
      return;
    }

    setShowQuoteForm(true);
  }

  return (
    <div className="portal-build-shell">
      <div className="portal-build-shell-bg" aria-hidden />

      <div className="portal-build-workspace">
        <div className="portal-build-panel">
          <div className="portal-build-panel-body">
            <div className="portal-build-stack">
              <h1 className="sr-only">{product.name} carport configuration</h1>

              <div id="carport-config-panel" className="portal-build-buildings-stack">
                {buildings.map((building, index) => (
                  <PortalBuildingModel
                    key={`building-${index}`}
                    building={building}
                    index={index}
                    product={product}
                    canRemove={buildings.length > 1}
                    onChange={(nextBuilding) => updateBuilding(index, nextBuilding)}
                    onRemove={() => removeBuilding(index)}
                  />
                ))}

                <div className="portal-build-config-footer">
                  <button
                    type="button"
                    onClick={addBuilding}
                    disabled={buildings.length >= MAX_BUILDINGS_PER_QUOTE}
                    className="portal-build-add-btn"
                  >
                    <span className="portal-build-add-btn-label">Add Building</span>
                    <span className="portal-build-add-btn-count">
                      (up to {MAX_BUILDINGS_PER_QUOTE} buildings)
                    </span>
                  </button>

                  {!showQuoteForm ? (
                    <button
                      type="button"
                      onClick={handleGetLiveQuote}
                      className="portal-build-live-quote-btn"
                    >
                      Get Live Quote
                    </button>
                  ) : null}
                </div>
              </div>

              {user && showQuoteForm && draftHydrated ? (
                <PortalQuoteRequestForm
                  buildings={buildings}
                  productSlug={product.slug}
                  user={user}
                  returnPath={pathname}
                />
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
