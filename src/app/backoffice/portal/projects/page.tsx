import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { PortalShowcaseProjectsTable } from "@/components/portal/portal-showcase-projects-table";
import {
  ensureDefaultShowcaseProjects,
  listShowcaseProjectsAdmin,
} from "@/server/portal/showcase-projects.repository";

function formatDateTime(value: Date) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(value);
}

export default async function PortalProjectsPage() {
  let projects: Awaited<ReturnType<typeof listShowcaseProjectsAdmin>> = [];
  let loadError: string | null = null;

  try {
    await ensureDefaultShowcaseProjects();
    projects = await listShowcaseProjectsAdmin();
  } catch (error) {
    loadError = error instanceof Error ? error.message : "Failed to load projects";
    projects = [];
  }

  const rows = projects.map((project) => ({
    id: project.id,
    slug: project.slug,
    title: project.title,
    location: project.location,
    productLine: project.productLine,
    structureType: project.structureType,
    description: project.description,
    imageUrl: project.imageUrl,
    stats: project.stats,
    featured: project.featured,
    published: project.published,
    sortOrder: project.sortOrder,
    updatedAt: project.updatedAt.toISOString(),
    updatedAtLabel: formatDateTime(project.updatedAt),
  }));

  return (
    <div className="admin-page-stack">
      <AdminPageHeader description="Manage case-study projects shown on the customer portal." />
      {loadError ? (
        <p className="admin-alert admin-alert-danger" role="alert">
          {loadError}
        </p>
      ) : null}
      <PortalShowcaseProjectsTable projects={rows} />
    </div>
  );
}
