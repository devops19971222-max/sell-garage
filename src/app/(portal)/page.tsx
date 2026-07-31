import { HeroSection } from "@/components/portal/hero-section";
import { InstallationServicesSection } from "@/components/portal/installation-services-section";
import { ProductLinesSection } from "@/components/portal/product-lines-section";
import { ProjectsShowcaseSection } from "@/components/portal/projects-showcase-section";
import { TrustStrip } from "@/components/portal/trust-strip";

export default function PortalHomePage() {
  return (
    <>
      <HeroSection />
      <TrustStrip />
      <ProductLinesSection />
      <ProjectsShowcaseSection />
      <InstallationServicesSection />
    </>
  );
}
