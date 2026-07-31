import { PortalImage } from "@/components/portal/portal-image";
import { RevealOnScroll } from "@/components/portal/reveal-on-scroll";
import { PORTAL_IMAGES } from "@/constants/portal-images";
import Link from "next/link";

export function HeroSection() {
  return (
    <section className="portal-hero">
      <div className="portal-hero-media" aria-hidden>
        <PortalImage
          src={PORTAL_IMAGES.hero}
          alt="Premium NextSpan solar carport at golden hour over EV parking"
          fill
          priority
          sizes="100vw"
          className="portal-hero-image absolute inset-0"
        />
        <div className="portal-hero-overlay" />
      </div>

      <div className="portal-hero-content">
        <RevealOnScroll className="portal-hero-copy">
          <p className="portal-hero-brand-mark">NextSpan</p>
          <h1 className="portal-hero-title">
            Solar carports engineered for commercial excellence
          </h1>
          <p className="portal-hero-lead">
            Design, engineer, manufacture, and install from first quote to final bolt for solar
            EPCs and general contractors.
          </p>

          <div className="portal-hero-actions">
            <Link href="#product-lines" className="portal-btn-primary portal-hero-cta">
              Explore carports
            </Link>
            <Link href="#featured-projects" className="portal-btn-secondary portal-hero-cta">
              View projects
            </Link>
          </div>
        </RevealOnScroll>
      </div>

      <a href="#portal-trust" className="portal-hero-scroll" aria-label="Scroll to highlights">
        <span className="portal-hero-scroll-icon" aria-hidden />
      </a>
    </section>
  );
}
