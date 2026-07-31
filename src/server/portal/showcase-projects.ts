import {
  PORTAL_FEATURED_PROJECTS,
  PORTAL_SHOWCASE_PROJECTS,
  type PortalShowcaseProject,
} from "@/constants/portal-showcase-projects";
import {
  listFeaturedShowcaseProjects,
  listPublishedShowcaseProjects,
} from "@/server/portal/showcase-projects.repository";

/** Published showcase projects for the portal, with constant fallback. */
export async function getPortalShowcaseProjects(): Promise<PortalShowcaseProject[]> {
  try {
    const projects = await listPublishedShowcaseProjects();
    if (projects.length > 0) return projects;
  } catch {
    // Fall through to constants when DB is unavailable or empty.
  }
  return [...PORTAL_SHOWCASE_PROJECTS];
}

/** Featured showcase projects for the home page, with constant fallback. */
export async function getFeaturedPortalShowcaseProjects(
  limit = 3,
): Promise<PortalShowcaseProject[]> {
  try {
    const projects = await listFeaturedShowcaseProjects(limit);
    if (projects.length > 0) return projects;
  } catch {
    // Fall through to constants when DB is unavailable or empty.
  }
  return PORTAL_FEATURED_PROJECTS.slice(0, limit);
}
