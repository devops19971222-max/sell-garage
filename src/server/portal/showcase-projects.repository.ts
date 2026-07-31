import {
  PORTAL_SHOWCASE_PROJECTS,
  type PortalShowcaseProject,
} from "@/constants/portal-showcase-projects";
import { db } from "@/lib/db";
import type { Prisma } from "@prisma/client";

export type ShowcaseProjectStat = {
  label: string;
  value: string;
};

export type ShowcaseProjectRecord = {
  id: string;
  slug: string;
  title: string;
  location: string;
  productLine: string;
  structureType: string;
  description: string;
  imageUrl: string;
  stats: ShowcaseProjectStat[];
  featured: boolean;
  published: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
};

export type UpsertShowcaseProjectInput = {
  slug: string;
  title: string;
  location: string;
  productLine: string;
  structureType: string;
  description: string;
  imageUrl: string;
  stats: ShowcaseProjectStat[];
  featured: boolean;
  published: boolean;
  sortOrder: number;
};

function parseStats(value: Prisma.JsonValue): ShowcaseProjectStat[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      if (!item || typeof item !== "object" || Array.isArray(item)) return null;
      const label = "label" in item && typeof item.label === "string" ? item.label.trim() : "";
      const statValue = "value" in item && typeof item.value === "string" ? item.value.trim() : "";
      if (!label || !statValue) return null;
      return { label, value: statValue };
    })
    .filter((item): item is ShowcaseProjectStat => item !== null);
}

function toRecord(row: {
  id: string;
  slug: string;
  title: string;
  location: string;
  productLine: string;
  structureType: string;
  description: string;
  imageUrl: string;
  stats: Prisma.JsonValue;
  featured: boolean;
  published: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}): ShowcaseProjectRecord {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    location: row.location,
    productLine: row.productLine,
    structureType: row.structureType,
    description: row.description,
    imageUrl: row.imageUrl,
    stats: parseStats(row.stats),
    featured: row.featured,
    published: row.published,
    sortOrder: row.sortOrder,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export function toPortalShowcaseProject(row: ShowcaseProjectRecord): PortalShowcaseProject {
  return {
    slug: row.slug,
    title: row.title,
    location: row.location,
    productLine: row.productLine,
    structureType: row.structureType,
    description: row.description,
    image: row.imageUrl,
    stats: row.stats,
  };
}

export async function listShowcaseProjectsAdmin(): Promise<ShowcaseProjectRecord[]> {
  const rows = await db.portalShowcaseProject.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
  return rows.map(toRecord);
}

/**
 * Ensures the current portal showcase catalog exists in the DB.
 * Inserts any missing seed projects by slug; does not overwrite edits.
 */
export async function ensureDefaultShowcaseProjects(): Promise<void> {
  const existing = await db.portalShowcaseProject.findMany({
    select: { slug: true },
  });
  const existingSlugs = new Set(existing.map((row) => row.slug));

  const missing = PORTAL_SHOWCASE_PROJECTS.filter(
    (project) => !existingSlugs.has(project.slug),
  );
  if (missing.length === 0) return;

  await db.portalShowcaseProject.createMany({
    data: missing.map((project, index) => {
      const catalogIndex = PORTAL_SHOWCASE_PROJECTS.findIndex((item) => item.slug === project.slug);
      return {
        slug: project.slug,
        title: project.title,
        location: project.location,
        productLine: project.productLine,
        structureType: project.structureType,
        description: project.description,
        imageUrl: project.image,
        stats: [...project.stats],
        featured: existingSlugs.size === 0 && catalogIndex > -1 && catalogIndex < 3,
        published: true,
        sortOrder: existingSlugs.size === 0 ? Math.max(catalogIndex, 0) : existingSlugs.size + index,
      };
    }),
    skipDuplicates: true,
  });
}

export async function listPublishedShowcaseProjects(): Promise<PortalShowcaseProject[]> {
  const rows = await db.portalShowcaseProject.findMany({
    where: { published: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
  return rows.map((row) => toPortalShowcaseProject(toRecord(row)));
}

export async function listFeaturedShowcaseProjects(limit = 3): Promise<PortalShowcaseProject[]> {
  const featured = await db.portalShowcaseProject.findMany({
    where: { published: true, featured: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    take: limit,
  });

  if (featured.length > 0) {
    return featured.map((row) => toPortalShowcaseProject(toRecord(row)));
  }

  const fallback = await db.portalShowcaseProject.findMany({
    where: { published: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    take: limit,
  });

  return fallback.map((row) => toPortalShowcaseProject(toRecord(row)));
}

export async function getShowcaseProjectById(id: string) {
  const row = await db.portalShowcaseProject.findUnique({ where: { id } });
  return row ? toRecord(row) : null;
}

export async function createShowcaseProject(input: UpsertShowcaseProjectInput) {
  const row = await db.portalShowcaseProject.create({
    data: {
      slug: input.slug,
      title: input.title,
      location: input.location,
      productLine: input.productLine,
      structureType: input.structureType,
      description: input.description,
      imageUrl: input.imageUrl,
      stats: input.stats,
      featured: input.featured,
      published: input.published,
      sortOrder: input.sortOrder,
    },
  });
  return toRecord(row);
}

export async function updateShowcaseProject(id: string, input: UpsertShowcaseProjectInput) {
  const row = await db.portalShowcaseProject.update({
    where: { id },
    data: {
      slug: input.slug,
      title: input.title,
      location: input.location,
      productLine: input.productLine,
      structureType: input.structureType,
      description: input.description,
      imageUrl: input.imageUrl,
      stats: input.stats,
      featured: input.featured,
      published: input.published,
      sortOrder: input.sortOrder,
    },
  });
  return toRecord(row);
}

export async function updateShowcaseProjectImageUrl(id: string, imageUrl: string) {
  const row = await db.portalShowcaseProject.update({
    where: { id },
    data: { imageUrl },
  });
  return toRecord(row);
}

export async function deleteShowcaseProject(id: string) {
  return db.portalShowcaseProject.delete({ where: { id } });
}
