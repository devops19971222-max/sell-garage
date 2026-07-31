import { CountUpValue } from "@/components/portal/count-up-value";
import { PortalImage } from "@/components/portal/portal-image";
import { PortalProjectsGallery } from "@/components/portal/portal-projects-gallery";
import { RevealOnScroll } from "@/components/portal/reveal-on-scroll";
import { PORTAL_IMAGES } from "@/constants/portal-images";
import { getPortalShowcaseProjects } from "@/server/portal/showcase-projects";
import Link from "next/link";

function sumParkingSpaces(
  projects: Awaited<ReturnType<typeof getPortalShowcaseProjects>>,
): number {
  return projects.reduce((total, project) => {
    const spaces = project.stats.find((stat) =>
      /parking spaces/i.test(stat.label),
    )?.value;
    const parsed = spaces ? Number.parseInt(spaces, 10) : NaN;
    return Number.isFinite(parsed) ? total + parsed : total;
  }, 0);
}

export default async function ProjectsPage() {
  const projects = await getPortalShowcaseProjects();
  const parkingSpaces = sumParkingSpaces(projects);
  const productLineCount = new Set(projects.map((project) => project.productLine)).size;

  const stats = [
    {
      value: parkingSpaces > 0 ? String(parkingSpaces) : String(projects.length),
      label: parkingSpaces > 0 ? "Parking spaces covered" : "Installed projects",
    },
    {
      value: String(productLineCount || 3),
      label: "Carport product lines",
    },
    {
      value: "100%",
      label: "Solar-ready structures",
    },
  ] as const;

  return (
    <>
      <section className="portal-page-hero portal-page-hero-short portal-projects-hero">
        <div className="portal-page-hero-media">
          <PortalImage
            src={PORTAL_IMAGES.installation}
            alt="NextSpan solar carport installation at a commercial site"
            fill
            priority
            sizes="100vw"
            className="absolute inset-0 portal-hero-image"
          />
          <div className="portal-page-hero-overlay portal-projects-hero-overlay" aria-hidden />
        </div>
        <div className="portal-page-hero-content mx-auto max-w-6xl px-6">
          <RevealOnScroll>
            <span className="portal-eyebrow portal-eyebrow-light">Installed carports</span>
            <h1 className="portal-page-hero-title">Projects</h1>
            <p className="portal-page-hero-lead portal-projects-hero-lead">
              Browse real NextSpan installs by product line, then configure the same structure for
              your parking count, span, and solar requirements.
            </p>
          </RevealOnScroll>
        </div>
      </section>

      <section className="portal-projects-workspace">
        <div className="portal-projects-workspace-inner mx-auto w-full max-w-7xl px-4 sm:px-6">
          <div className="portal-projects-panel">
            <div className="portal-projects-metrics" aria-label="Project highlights">
              {stats.map((stat) => (
                <div key={stat.label} className="portal-projects-metric">
                  <CountUpValue value={stat.value} className="portal-projects-metric-value" />
                  <p className="portal-projects-metric-label">{stat.label}</p>
                </div>
              ))}
            </div>

            <div className="portal-projects-panel-header">
              <div>
                <h2 className="portal-projects-panel-title">Installed projects by product line</h2>
                <p className="portal-projects-panel-lead">
                  Filter by Vetro, Carson, or Luise to see how each structure performs in the field, then configure that line for your site.
                </p>
              </div>
              <Link href="/carports" className="portal-btn-primary shrink-0">
                Explore carports
              </Link>
            </div>

            <div className="portal-projects-panel-body">
              <PortalProjectsGallery projects={projects} />
            </div>
          </div>
        </div>
      </section>

      <section className="portal-section-muted py-16 lg:py-20">
        <RevealOnScroll className="mx-auto max-w-3xl px-6 text-center">
          <span className="portal-eyebrow">Start your project</span>
          <h2 className="portal-section-title">Ready to quote your site?</h2>
          <p className="portal-section-lead">
            Configure a carport online for transparent USD pricing, or contact our team for span,
            wind zone, and solar requirements tailored to your project.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/carports" className="portal-btn-primary px-6 py-3">
              Explore carports
            </Link>
            <Link href="/contact" className="portal-btn-secondary px-6 py-3">
              Contact our team
            </Link>
          </div>
        </RevealOnScroll>
      </section>
    </>
  );
}
