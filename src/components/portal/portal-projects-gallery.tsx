"use client";

import { PortalShowcaseProjectCard } from "@/components/portal/portal-showcase-project-card";
import { RevealOnScroll } from "@/components/portal/reveal-on-scroll";
import { PORTAL_PRODUCTS } from "@/constants/portal-products";
import type { PortalShowcaseProject } from "@/constants/portal-showcase-projects";
import { useMemo, useState } from "react";

type FilterId = "all" | string;

type PortalProjectsGalleryProps = {
  projects: PortalShowcaseProject[];
};

export function PortalProjectsGallery({ projects }: PortalProjectsGalleryProps) {
  const [filter, setFilter] = useState<FilterId>("all");

  const productLines = useMemo(() => {
    const present = new Set(projects.map((project) => project.productLine));
    return PORTAL_PRODUCTS.filter((product) => present.has(product.name)).map(
      (product) => product.name,
    );
  }, [projects]);

  const filtered = useMemo(() => {
    if (filter === "all") return projects;
    return projects.filter((project) => project.productLine === filter);
  }, [filter, projects]);

  return (
    <div className="portal-projects-gallery">
      <div className="portal-projects-filters" role="tablist" aria-label="Filter by product line">
        <button
          type="button"
          role="tab"
          aria-selected={filter === "all"}
          className={
            filter === "all"
              ? "portal-projects-filter is-active"
              : "portal-projects-filter"
          }
          onClick={() => setFilter("all")}
        >
          All projects
        </button>
        {productLines.map((line) => (
          <button
            key={line}
            type="button"
            role="tab"
            aria-selected={filter === line}
            className={
              filter === line
                ? "portal-projects-filter is-active"
                : "portal-projects-filter"
            }
            onClick={() => setFilter(line)}
          >
            {line}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="portal-projects-empty" role="status">
          No installed projects for this product line yet. Explore the catalog to configure one.
        </p>
      ) : (
        <div className="portal-projects-grid">
          {filtered.map((project, index) => (
            <RevealOnScroll
              key={project.slug}
              className="h-full"
              delayClassName={`reveal-${(index % 3) + 1}`}
            >
              <PortalShowcaseProjectCard project={project} />
            </RevealOnScroll>
          ))}
        </div>
      )}
    </div>
  );
}
