import { PortalImage } from "@/components/portal/portal-image";
import { getPortalProduct } from "@/constants/portal-products";
import type { PortalShowcaseProject } from "@/constants/portal-showcase-projects";
import Link from "next/link";

type PortalShowcaseProjectCardProps = {
  project: PortalShowcaseProject;
};

export function PortalShowcaseProjectCard({ project }: PortalShowcaseProjectCardProps) {
  const product = getPortalProduct(project.productLine);
  const configureHref = product ? `/carports/${product.slug}/build` : "/carports";

  return (
    <article className="portal-showcase-card">
      <div className="portal-showcase-card-media">
        <PortalImage
          src={project.image}
          alt={`${project.title} — ${project.productLine} solar carport in ${project.location}`}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1100px) 40vw, 280px"
          className="absolute inset-0"
        />
        <div className="portal-showcase-card-shade" aria-hidden />
      </div>

      <div className="portal-showcase-card-body">
        <div className="portal-showcase-card-meta">
          <p className="portal-showcase-card-location">{project.location}</p>
          <p className="portal-showcase-card-line">
            <span>{project.productLine}</span>
            <span className="portal-showcase-card-line-sep" aria-hidden>
              ·
            </span>
            <span className="portal-showcase-card-type">{project.structureType}</span>
          </p>
        </div>

        <h3 className="portal-showcase-card-title">{project.title}</h3>
        <p className="portal-showcase-card-desc">{project.description}</p>

        <dl className="portal-showcase-card-stats">
          {project.stats.map((stat) => (
            <div key={stat.label} className="portal-showcase-card-stat">
              <dt>{stat.label}</dt>
              <dd>{stat.value}</dd>
            </div>
          ))}
        </dl>

        <Link href={configureHref} className="portal-showcase-card-cta">
          Configure {project.productLine}
        </Link>
      </div>
    </article>
  );
}
