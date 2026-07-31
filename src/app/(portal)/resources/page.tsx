import { PortalImage } from "@/components/portal/portal-image";
import { PORTAL_IMAGES } from "@/constants/portal-images";

const RESOURCES = [
  "Product specification sheets (Vetro, Carson, Luise)",
  "Foundation and footing design guides",
  "Solar integration and loading documentation",
  "Installation checklists and safety protocols",
] as const;

export default function ResourcesPage() {
  return (
    <>
      <section className="portal-page-hero portal-page-hero-short">
        <div className="portal-page-hero-media">
          <PortalImage
            src={PORTAL_IMAGES.hero}
            alt=""
            fill
            sizes="100vw"
            className="absolute inset-0"
          />
          <div className="portal-page-hero-overlay" aria-hidden />
        </div>
        <div className="portal-page-hero-content mx-auto max-w-6xl px-6">
          <span className="portal-eyebrow portal-eyebrow-light">Documentation</span>
          <h1 className="portal-page-hero-title">Resources</h1>
          <p className="portal-page-hero-lead">
            Specifications, guides, and technical documentation for your team.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-3xl px-6 py-14">
        <ul className="portal-checklist">
          {RESOURCES.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p className="mt-8 text-sm leading-relaxed text-[var(--portal-text-muted)]">
          Resource downloads will be published here. Contact NextSpan for early access to product
          documentation.
        </p>
      </div>
    </>
  );
}
