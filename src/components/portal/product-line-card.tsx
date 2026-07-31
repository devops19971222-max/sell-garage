import { PortalImage } from "@/components/portal/portal-image";
import type { PortalProduct } from "@/constants/portal-products";
import Link from "next/link";

type ProductLineCardProps = {
  product: PortalProduct;
};

export function ProductLineCard({ product }: ProductLineCardProps) {
  const ctaHref = product.cta?.href ?? `/carports/${product.slug}/build`;
  const ctaLabel = product.cta?.label ?? "Build & Order";

  return (
    <article className="portal-product-card group h-full">
      <div className="portal-product-card-media">
        <PortalImage
          src={product.image}
          alt={`${product.name} ${product.structureType} solar carport`}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="absolute inset-0"
        />
        <div className="portal-product-card-shade" aria-hidden />
      </div>

      <div className="portal-product-card-body">
        <div className="portal-product-card-copy">
          <p className="portal-product-card-type">{product.structureType}</p>
          <h3 className="portal-product-card-title">{product.name}</h3>
          {product.tagline ? (
            <p className="portal-product-card-tagline">{product.tagline}</p>
          ) : null}
          <p className="portal-product-card-desc">{product.description}</p>
        </div>

        <Link href={ctaHref} className="portal-btn-primary w-full">
          {ctaLabel}
        </Link>
      </div>
    </article>
  );
}
