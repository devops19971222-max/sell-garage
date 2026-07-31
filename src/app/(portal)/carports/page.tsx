import { ProductLineCard } from "@/components/portal/product-line-card";
import { PortalImage } from "@/components/portal/portal-image";
import { RevealOnScroll } from "@/components/portal/reveal-on-scroll";
import { PORTAL_IMAGES } from "@/constants/portal-images";
import { PORTAL_CARPORT_PAGE_PRODUCTS } from "@/constants/portal-products";
import Link from "next/link";

export default function CarportsPage() {
  return (
    <>
      <section className="portal-page-hero portal-page-hero-short portal-carports-hero">
        <div className="portal-page-hero-media">
          <PortalImage
            src={PORTAL_IMAGES.hero}
            alt="NextSpan solar carport product lines"
            fill
            priority
            sizes="100vw"
            className="absolute inset-0"
          />
          <div className="portal-page-hero-overlay portal-carports-hero-overlay" aria-hidden />
        </div>
        <div className="portal-page-hero-content mx-auto max-w-6xl px-6">
          <RevealOnScroll>
            <span className="portal-eyebrow portal-eyebrow-light">Product catalog</span>
            <h1 className="portal-page-hero-title">Carports</h1>
            <p className="portal-page-hero-lead portal-carports-hero-lead">
              Choose an engineered product line, configure it for your site, and request a live
              quote or contact us for a custom carport.
            </p>
          </RevealOnScroll>
        </div>
      </section>

      <section className="portal-carports-workspace">
        <div className="portal-carports-workspace-inner mx-auto w-full max-w-6xl px-4 sm:px-6">
          <div className="portal-carports-panel">
            <div className="portal-carports-panel-header">
              <div>
                <h2 className="portal-carports-panel-title">Product lines</h2>
                <p className="portal-carports-panel-lead">
                  Pick a structure, then build parking count, finish, and solar options into a quote.
                </p>
              </div>
              <Link href="/quotes" className="portal-btn-primary shrink-0">
                View quotes
              </Link>
            </div>

            <div className="portal-carports-panel-body">
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {PORTAL_CARPORT_PAGE_PRODUCTS.map((product, index) => (
                  <RevealOnScroll
                    key={product.slug}
                    className="h-full"
                    delayClassName={`reveal-${(index % 3) + 1}`}
                  >
                    <ProductLineCard product={product} />
                  </RevealOnScroll>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
