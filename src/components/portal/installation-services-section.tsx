import { PortalImage } from "@/components/portal/portal-image";
import { RevealOnScroll } from "@/components/portal/reveal-on-scroll";
import { PORTAL_IMAGES } from "@/constants/portal-images";
import Link from "next/link";

const SERVICES = [
  "Site assessment & engineering support",
  "Manufacturing and staged delivery",
  "Professional installation crews nationwide",
  "Commissioning and handoff documentation",
] as const;

export function InstallationServicesSection() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-16 lg:py-24">
      <div className="portal-split-section">
        <RevealOnScroll className="portal-split-media">
          <PortalImage
            src={PORTAL_IMAGES.installation}
            alt="NextSpan crew installing a commercial solar carport"
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="absolute inset-0 min-h-[20rem]"
          />
        </RevealOnScroll>

        <RevealOnScroll className="portal-split-copy" delayClassName="reveal-2">
          <span className="portal-eyebrow">Turnkey delivery</span>
          <h2 className="portal-section-title text-left">Installation services</h2>
          <p className="portal-section-lead text-left">
            From foundation to final bolt on schedule, built to NextSpan standards, ready for
            solar.
          </p>

          <ul className="portal-checklist">
            {SERVICES.map((service) => (
              <li key={service}>{service}</li>
            ))}
          </ul>

          <Link href="/contact" className="portal-btn-dark mt-8 inline-flex px-6 py-3">
            Contact us for installation
          </Link>
        </RevealOnScroll>
      </div>
    </section>
  );
}
