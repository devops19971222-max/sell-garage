import Link from "next/link";
import { PortalImage } from "@/components/portal/portal-image";
import { formatQuoteSiteAddressLines } from "@/lib/quote-display";
import {
  formatPortalQuoteDate,
  portalQuoteStatusClass,
  portalQuoteStatusLabel,
} from "@/lib/portal-quote-display";
import {
  resolvePortalProjectImage,
  resolvePortalProjectProductName,
} from "@/lib/portal-project-display";
import type { SerializedPortalProjectListItem } from "@/lib/serialize-portal-project";

export type { SerializedPortalProjectListItem };

function formatPrice(value: unknown) {
  if (value == null) return "—";
  const amount = Number(value);
  if (Number.isNaN(amount)) return "—";
  return `$${amount.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
}

export function PortalProjectCard({
  project,
  onRemove,
  removing = false,
}: {
  project: SerializedPortalProjectListItem;
  onRemove?: () => void;
  removing?: boolean;
}) {
  const addressLines = formatQuoteSiteAddressLines(project);
  const siteLabel = addressLines?.[0] ?? `${project.productCode} · ${project.structureType}`;
  const metaLabel = addressLines?.[1] ?? `${project.parkingSpaces} parking spaces`;
  const productName = resolvePortalProjectProductName(project.productCode);
  const imageSrc = resolvePortalProjectImage(project.productCode);

  return (
    <article className="portal-project-card group">
      <div className="portal-project-card-link">
        <div className="portal-project-card-media">
          <PortalImage
            src={imageSrc}
            alt={`${productName} solar carport — ${project.structureType}`}
            fill
            sizes="(max-width: 640px) 100vw, 240px"
            className="absolute inset-0"
          />
          <div className="portal-project-card-media-shade" aria-hidden />
          <span className="portal-project-card-product">{productName}</span>
        </div>

        <div className="portal-project-card-body">
          <div className="portal-project-card-head">
            <div className="portal-project-card-head-copy">
              <p className="portal-project-card-ref">{project.reference}</p>
              <h2 className="portal-project-card-title">{siteLabel}</h2>
              <p className="portal-project-card-meta">{metaLabel}</p>
            </div>
            <div className="portal-project-card-head-actions">
              <span className={portalQuoteStatusClass(project.status, project.depositState)}>
                {portalQuoteStatusLabel(project.status, project.depositState)}
              </span>
              {onRemove ? (
                <button
                  type="button"
                  className="portal-project-card-remove"
                  aria-label={`Remove quote ${project.reference}`}
                  disabled={removing}
                  onClick={onRemove}
                >
                  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="h-4 w-4">
                    <path
                      d="M9 3h6m-8 4h10m-1 0-.9 12.1a1 1 0 0 1-1 .9H9.9a1 1 0 0 1-1-.9L8 7m3 4v5m4-5v5"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              ) : null}
            </div>
          </div>

          <div className="portal-project-card-specs">
            <span className="portal-project-chip">{project.structureType}</span>
            <span className="portal-project-chip">
              {project.parkingSpaces} parking {project.parkingSpaces === 1 ? "space" : "spaces"}
            </span>
          </div>

          <div className="portal-project-card-foot">
            <div>
              <p className="portal-project-card-label">Estimated price</p>
              <p className="portal-project-card-price">{formatPrice(project.sellingPriceUsd)}</p>
            </div>
            <div className="portal-project-card-foot-end">
              <div className="text-right">
                <p className="portal-project-card-label">Updated</p>
                <p className="portal-project-card-date">{formatPortalQuoteDate(project.updatedAt)}</p>
              </div>
              <span className="portal-project-card-arrow" aria-hidden>
                <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5">
                  <path
                    fillRule="evenodd"
                    d="M3 10a.75.75 0 0 1 .75-.75h10.638L10.23 5.29a.75.75 0 1 1 1.04-1.08l5.5 5.25a.75.75 0 0 1 0 1.08l-5.5 5.25a.75.75 0 1 1-1.04-1.08l4.158-3.96H3.75A.75.75 0 0 1 3 10Z"
                    clipRule="evenodd"
                  />
                </svg>
              </span>
            </div>
          </div>
        </div>

        <Link
          href={`/quotes/${project.id}`}
          className="portal-project-card-stretched-link"
          aria-label={`View quote ${project.reference}`}
        />
      </div>
    </article>
  );
}
