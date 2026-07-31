import { PortalShowcaseProjectCard } from "@/components/portal/portal-showcase-project-card";
import { RevealOnScroll } from "@/components/portal/reveal-on-scroll";
import { getFeaturedPortalShowcaseProjects } from "@/server/portal/showcase-projects";
import Link from "next/link";

export async function ProjectsShowcaseSection() {
  const featuredProjects = await getFeaturedPortalShowcaseProjects(4);

  return (
    <section id="featured-projects" className="py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-6">
        <RevealOnScroll className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="portal-eyebrow">Featured work</span>
            <h2 className="portal-section-title text-left">Projects across commercial sites</h2>
            <p className="portal-section-lead text-left">
              Engineered carports delivered for solar EPCs and general contractors nationwide.
            </p>
          </div>
          <Link href="/projects" className="portal-btn-dark shrink-0 px-6 py-3">
            View all projects
          </Link>
        </RevealOnScroll>

        <div className="portal-projects-grid mt-12">
          {featuredProjects.map((project, index) => (
            <RevealOnScroll
              key={project.slug}
              className="h-full"
              delayClassName={`reveal-${(index % 4) + 1}`}
            >
              <PortalShowcaseProjectCard project={project} />
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
