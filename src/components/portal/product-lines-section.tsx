import { ProductLineCard } from "@/components/portal/product-line-card";
import { RevealOnScroll } from "@/components/portal/reveal-on-scroll";
import { PORTAL_CARPORT_PAGE_PRODUCTS } from "@/constants/portal-products";

export function ProductLinesSection() {
  return (
    <section id="product-lines" className="portal-section-muted py-16 lg:py-24">
      <div className="mx-auto w-[80%] px-6">
        <RevealOnScroll className="mx-auto max-w-2xl text-center">
          <span className="portal-eyebrow">Product lines</span>
          <h2 className="portal-section-title">Quote &amp; order your carport</h2>
          <p className="portal-section-lead">
            Choose the structure that fits your span, wind zone, and site, or contact us for a
            custom build.
          </p>
        </RevealOnScroll>

        <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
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
    </section>
  );
}
