import Link from "next/link";
import { PortalImage } from "@/components/portal/portal-image";
import { PortalProjectCard } from "@/components/portal/portal-project-card";
import { PORTAL_IMAGES } from "@/constants/portal-images";
import type { SerializedPortalProjectListItem } from "@/lib/serialize-portal-project";

export function PortalProfileAcceptedQuotes({
  quotes,
  embedded = false,
}: {
  quotes: SerializedPortalProjectListItem[];
  embedded?: boolean;
}) {
  if (quotes.length === 0) {
    if (embedded) {
      return (
        <section className="portal-profile-quotes-empty">
          <div className="portal-profile-quotes-empty-visual">
            <PortalImage
              src={PORTAL_IMAGES.products.vetro}
              alt="NextSpan Vetro solar carport canopy"
              fill
              sizes="320px"
              className="absolute inset-0"
            />
          </div>
          <div className="portal-profile-quotes-empty-copy">
            <h3 className="portal-profile-quotes-empty-title">No accepted quotes yet</h3>
            <p className="portal-profile-quotes-empty-lead">
              When you accept a quote, it will appear here so you can revisit pricing, site details,
              and proposal downloads anytime.
            </p>
            <div className="portal-profile-quotes-empty-actions">
              <Link href="/quotes" className="portal-btn-primary px-6 py-2.5">
                View your quotes
              </Link>
              <Link href="/carports/vetro/build" className="portal-btn-secondary px-6 py-2.5">
                Configure a carport
              </Link>
            </div>
          </div>
        </section>
      );
    }

    return (
      <section className="portal-profile-accepted-section">
        <div className="portal-profile-section-header">
          <div>
            <span className="portal-eyebrow">Your agreements</span>
            <h2 className="portal-section-title mt-3">Accepted quotes</h2>
            <p className="portal-section-lead mt-2 max-w-2xl">
              Accepted quotes ready for production, delivery, and installation planning.
            </p>
          </div>
          <div className="portal-profile-section-actions">
            <Link href="/quotes" className="portal-btn-ghost px-4 py-2">
              View all quotes
            </Link>
          </div>
        </div>

        <div className="portal-profile-accepted-empty">
          <div className="portal-profile-accepted-empty-media">
            <PortalImage
              src={PORTAL_IMAGES.products.vetro}
              alt="NextSpan Vetro solar carport canopy"
              fill
              sizes="(max-width: 768px) 100vw, 40vw"
              className="absolute inset-0"
            />
            <div className="portal-profile-accepted-empty-shade" aria-hidden />
          </div>
          <div className="portal-profile-accepted-empty-body">
            <span className="portal-eyebrow">Nothing accepted yet</span>
            <h3 className="portal-section-title mt-3 text-left">Your accepted quotes will live here</h3>
            <p className="portal-section-lead mt-3 text-left">
              Once you accept a quote, it appears in this list so you can revisit pricing, site
              details, and proposal downloads anytime.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/quotes" className="portal-btn-primary px-6 py-2.5">
                View your quotes
              </Link>
              <Link href="/carports/vetro/build" className="portal-btn-secondary px-6 py-2.5">
                Configure a carport
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      className={
        embedded ? "portal-profile-accepted-section is-embedded" : "portal-profile-accepted-section"
      }
    >
      {!embedded ? (
        <div className="portal-profile-section-header">
          <div>
            <span className="portal-eyebrow">Your agreements</span>
            <h2 className="portal-section-title mt-3">Accepted quotes</h2>
            <p className="portal-section-lead mt-2 max-w-2xl">
              Accepted quotes ready for production, delivery, and installation planning.
            </p>
          </div>
          <div className="portal-profile-section-actions">
            <span className="portal-status-badge is-success">{quotes.length} accepted</span>
            <Link href="/quotes" className="portal-btn-ghost px-4 py-2">
              View all quotes
            </Link>
          </div>
        </div>
      ) : null}

      <div className="portal-profile-accepted-list">
        {quotes.map((quote) => (
          <PortalProjectCard key={quote.id} project={quote} />
        ))}
      </div>
    </section>
  );
}
