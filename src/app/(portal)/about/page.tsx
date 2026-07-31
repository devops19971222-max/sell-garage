import { PortalImage } from "@/components/portal/portal-image";
import { RevealOnScroll } from "@/components/portal/reveal-on-scroll";
import { PORTAL_IMAGES } from "@/constants/portal-images";
import Link from "next/link";

const VALUES = [
  {
    title: "Engineering first",
    body: "Every structure is parametrically modeled against real wind, span, and solar loading requirements.",
  },
  {
    title: "Built for the field",
    body: "Manufacturing and installation teams work from the same NextSpan specifications your quote is priced on.",
  },
  {
    title: "Partner-ready",
    body: "Solar EPCs and general contractors get transparent USD pricing and owner-grade proposals.",
  },
] as const;

export default function AboutPage() {
  return (
    <>
      <section className="portal-page-hero portal-page-hero-short">
        <div className="portal-page-hero-media">
          <PortalImage
            src={PORTAL_IMAGES.installation}
            alt="NextSpan commercial carport installation"
            fill
            sizes="100vw"
            className="absolute inset-0"
          />
          <div className="portal-page-hero-overlay" aria-hidden />
        </div>
        <div className="portal-page-hero-content mx-auto max-w-6xl px-6">
          <RevealOnScroll>
            <span className="portal-eyebrow portal-eyebrow-light">About NextSpan</span>
            <h1 className="portal-page-hero-title">Premium carports, end to end</h1>
            <p className="portal-page-hero-lead portal-about-hero-lead">
              We design, engineer, manufacture, and install premium carports for solar EPCs and
              general contractors across commercial and industrial sites.
            </p>
          </RevealOnScroll>
        </div>
      </section>

      <section className="portal-split-section mx-auto max-w-6xl gap-12 px-6 py-16 lg:py-24">
        <RevealOnScroll className="portal-split-copy order-2 lg:order-1" delayClassName="reveal-2">
          <span className="portal-eyebrow">Our approach</span>
          <h2 className="portal-section-title text-left">Built for professional teams</h2>
          <p className="portal-section-lead text-left">
            From Carson T-span steel to Luise architectural canopies, our product lines cover the
            spans and aesthetics that commercial projects demand with quoting and delivery built
            for professional teams.
          </p>
          <Link href="/carports" className="portal-btn-primary mt-8 inline-flex px-6 py-3">
            View product lines
          </Link>
        </RevealOnScroll>

        <RevealOnScroll className="portal-split-media order-1 lg:order-2">
          <PortalImage
            src={PORTAL_IMAGES.installation}
            alt="NextSpan commercial carport installation"
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="absolute inset-0 min-h-[18rem]"
          />
        </RevealOnScroll>
      </section>

      <section className="portal-section-muted py-16 lg:py-20">
        <div className="mx-auto grid max-w-6xl gap-8 px-6 md:grid-cols-3">
          {VALUES.map((value, index) => (
            <RevealOnScroll
              key={value.title}
              as="article"
              className="portal-value-card"
              delayClassName={`reveal-${(index % 3) + 1}`}
            >
              <h2 className="text-lg font-semibold text-[var(--portal-text)]">{value.title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--portal-text-muted)]">
                {value.body}
              </p>
            </RevealOnScroll>
          ))}
        </div>
      </section>
    </>
  );
}
