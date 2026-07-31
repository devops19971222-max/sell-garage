import { CarportBuildConfigurator } from "@/components/portal/carport-build-configurator";
import { getPortalUser } from "@/lib/portal-auth";
import { notFound } from "next/navigation";
import { getPortalProduct } from "@/constants/portal-products";
import { Suspense } from "react";

type BuildPageProps = {
  params: Promise<{ product: string }>;
};

export default async function BuildCarportPage({ params }: BuildPageProps) {
  const { product: productSlug } = await params;
  const product = getPortalProduct(productSlug);

  if (!product) {
    notFound();
  }

  const user = await getPortalUser();

  return (
    <Suspense
      fallback={
        <div className="portal-build-shell">
          <div className="portal-build-shell-bg" aria-hidden />
          <div className="portal-build-workspace">
            <div className="portal-build-panel">
              <div className="portal-build-panel-body min-h-64" />
            </div>
          </div>
        </div>
      }
    >
      <CarportBuildConfigurator product={product} user={user} />
    </Suspense>
  );
}
